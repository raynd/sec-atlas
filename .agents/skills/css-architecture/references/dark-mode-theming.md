# Dark Mode, Theme Switching, FOUC & High Contrast

## Token Architecture

Treat theming as a first-class architectural concern, not a visual preference layer (src: css-architecture.com/advanced-theming-dark-mode-implementation).

### Three-Tier Resolution

Enforce **unidirectional** resolution: primitives → semantics → components. Never let a component reference a primitive directly, and never let a semantic token read a component-scoped variable.

| Layer | Change frequency | Who may reference it |
|---|---|---|
| Primitive (raw hex/hsl, no semantics) | Never (brand palette) | Semantic layer only |
| Semantic (`--color-surface`, `--color-text-primary`, `--color-border-subtle`) | On palette redesign | Components, canvas/SVG renderers |
| Theme override (attribute-scoped redefinition) | Per theme | Nobody — it only redefines semantics |

- Rebind **only the semantic layer** in the dark override; primitives never change. This eliminates duplication and keeps token diffs minimal in CI audits.
- Name tokens `--{category}-{property}-{variant}`, encoding tier, category, role and optional state. Never invent ad-hoc names; token sprawl is the primary failure mode at scale.
- Namespace every custom property by tier (`--color-`, `--space-`, `--font-`) so multiple design systems coexist in one DOM tree without collisions.
- Export the schema from the design tool as the single source of truth.
- Components may reference **only** semantic tokens — never a hex literal, never a primitive — so a palette swap cannot leak into layout or contrast decisions (src: css-architecture.com/prefers-color-scheme-integration, src: css-architecture.com/runtime-theme-switching).
- Consume with a fallback — `background: var(--color-surface, #ffffff)` — so an unregistered token degrades instead of going transparent. The fallback is a safety net, never the value.

```css
@property --color-surface { syntax: '<color>'; inherits: true; initial-value: #ffffff; }

:root {
  /* primitives — never redeclared by a theme */
  --primitive-slate-50: #f8fafc;
  --primitive-slate-900: #0f172a;
  --primitive-blue-600: #2563eb;

  /* semantic — the only layer themes rebind */
  --color-surface: var(--primitive-slate-50);
  --color-text-primary: var(--primitive-slate-900);
  --color-action: var(--primitive-blue-600);

  color-scheme: light;
}

[data-theme="dark"] {
  --color-surface: var(--primitive-slate-900);
  --color-text-primary: var(--primitive-slate-50);
  color-scheme: dark;
}
```

(src: css-architecture.com/runtime-theme-switching, css-architecture.com/zero-js-runtime-theme-switching-with-css-variables)

- Register typed custom properties with `@property` (`syntax: '<color>'`, `inherits: true`, `initial-value`) before consuming them: this blocks invalid-value coercion during theme swaps and enables native CSS interpolation for color transitions.
- Declare `color-scheme: light` / `color-scheme: dark` alongside each token block so the browser paints form controls, scrollbars, and the canvas background in the matching mode from the first frame.

### Layering and Precedence

Use `@layer` to make override precedence explicit rather than relying on selector specificity; declare layer order once, globally (src: css-architecture.com/prefers-color-scheme-integration).

```css
@layer base, theme, brand;

@layer theme {
  [data-theme="dark"] {
    --color-surface-default: #0f172a;
    --color-text-primary: #f8fafc;
  }
}

@layer brand {
  [data-brand="acme"] {
    --color-surface-default: #1a0a2e;
  }
}
```

- Add a **brand override layer above the semantic layer** for multi-brand/multi-tenant theming; never fork the semantic layer per brand.
- Scope theme overrides with attribute selectors (`[data-theme="dark"]`), not class soup, to avoid global namespace collisions.
- Switch themes by re-declaring semantic tokens under a single root selector inside the `theme` layer. Never restyle components per theme, and never hardcode light/dark hex values in component CSS.

### Paint vs Geometry Partitioning

Custom-property invalidation is coarse: re-pointing one variable forces style recalculation across every dependent element. A theme block that differs in spacing, radius, size, or font drags the whole document through layout on every switch (src: css-architecture.com/advanced-theming-dark-mode-implementation/theme-transition-motion-performance).

**Rule: never let a theme block declare a token that forces re-measure. Enforce it in the build, not in review.**

| `$type` | Partition | Why |
|---|---|---|
| `color`, `shadow`, `gradient`, `image` | paint | paint-only; safe inside `[data-theme]` |
| `dimension` | geometry | obviously forces re-measure |
| `number` | geometry (default) | may be consumed as `line-height` or `flex-grow`; compiler cannot know |
| `duration` | geometry (default) | gates transitions on layout-affecting properties |

- Classify every token by the CSS properties it can *land in*, never by how its value looks. Start from a small allow-list of paint types and widen deliberately.
- Give geometry tokens a single home (one non-themed source of truth); theme blocks must never redeclare them.
- Filter tokens **before** formatting so the compiler is structurally incapable of emitting geometry into a theme block.
- Extend the same partition rule to application stylesheets, not only the token build.
- Treat silent dropping as defense-in-depth only: add a build gate that **fails** when a geometry token appears in a theme source directory.

```javascript
// scripts/partition.mjs
export const PAINT_TYPES = new Set(['color', 'shadow', 'gradient']);
export const isPaint = (token) => PAINT_TYPES.has(token.$type);
```

```javascript
// sd.config.mjs — filter runs before format
{
  destination: 'theme-dark.css',
  format: 'css/variables',
  filter: (token) => isPaint(token) && token.filePath.includes('/dark/'),
  options: { selector: '[data-theme="dark"]' },
}
```

### Shadow DOM

Re-export global semantic tokens as local aliases on `:host`; `:host` inherits `:root` custom properties, so components stay portable across shadow boundaries.

```css
:root { --color-surface-default: #ffffff; }

:host {
  --card-surface: var(--color-surface-default);
  background-color: var(--card-surface);
}
```

### Asset Theming (SVG, Raster, Favicon)

Tokens cover the interface; assets do not follow automatically — treat four asset classes separately (src: css-architecture.com/theming-svg-and-favicon-assets-for-dark-mode).

- **Single-colour icons**: use `fill="currentColor"` and `color: inherit`. `currentColor` resolves to the computed `color`, which the theme already sets via text tokens, so the icon inherits both theme and local context (muted in secondary text, inverted in a filled button) with zero extra rules. This one change covers the majority of icons.
- **Multi-colour inline SVG**: remap each baked colour individually via CSS rules keyed on the exact source value — CSS properties override presentation attributes, so the stylesheet wins over markup `fill`. Keying on exact values keeps the mapping explicit and auditable: list every diagram colour and confirm each has a dark counterpart.
- **Discipline**: authors must use only palette values in SVG markup; ad-hoc colours break the audit and cannot be remapped.

### Canvas & Chart Theming

A theme swap repaints everything reading a custom property **except canvas**: its pixels were drawn once from values resolved once. Redraw explicitly on `data-theme` change (src: css-architecture.com/canvas-chart-theming).

- Declare chart colours as first-class semantic tokens (`--ds-chart-*`) so they participate in the contrast gate, drift check and theme-parity check. A palette hardcoded in the chart component config is invisible to all of them.
- Resolve tokens with `getComputedStyle` once per draw and hand the renderer plain colour strings; read from `document.documentElement` for the global palette, or from the chart container to pick up component/brand-scoped overrides.
- Redraw in place (update series colours and re-render); never destroy and rebuild the chart instance on toggle.
- SVG charts need no redraw: bind fills/strokes to `var(--ds-chart-*)` or `currentColor` and let CSS cascade handle the swap.

```javascript
const CHART_TOKENS = ['axis', 'gridline', 'label', 'series-1', 'series-2', 'series-3'];

export function readChartPalette(el = document.documentElement) {
  const styles = getComputedStyle(el);
  return Object.fromEntries(CHART_TOKENS.map((name) => [
    name, styles.getPropertyValue(`--ds-chart-${name}`).trim(),
  ]));
}
```
(src: css-architecture.com/canvas-chart-theming)

## Theme Resolution & Switching

### Resolve in CSS First, JavaScript Second

Semantic tokens must resolve to light/dark palettes with no JS dependency; JS only sets an override attribute (src: css-architecture.com/prefers-color-scheme-integration). Prefer zero-JS runtime resolution where the product allows it; JS is required only for explicit user override.

Implement a three-state model — `system` (no attribute), `light`, `dark` — where `prefers-color-scheme` supplies the default and an explicit `data-theme` attribute suppresses it (src: css-architecture.com/syncing-system-preference-with-a-manual-theme-override).

- Guard the dark media query with `:not()` so a locked user choice wins regardless of OS state.
- When `data-theme` is absent, the `@media` block drives appearance and the `:not()` guards are inert; when present, the guards suppress the media query and the explicit selector wins.
- Set `data-theme="system"` only if you need it visible to CSS; otherwise omit the attribute entirely and let `@media` drive the cascade.
- Never use `prefers-color-scheme` alone as the switch mechanism — it cannot express an explicit user override.

```css
:root {
  --color-bg: #ffffff;
  --color-surface: #f1f5f9;
  --color-text: #0f172a;
  --color-border: #e2e8f0;
}

/* OS dark fires ONLY when data-theme is absent or "system" */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]):not([data-theme="dark"]) {
    --color-bg: #0f172a;
    --color-surface: #1e293b;
    --color-text: #f1f5f9;
    --color-border: #334155;
  }
}

/* Explicit user override — highest priority */
[data-theme="dark"]  { --color-bg: #0f172a; --color-text: #f1f5f9; }
[data-theme="light"] { --color-bg: #ffffff; --color-text: #0f172a; }
```

| Mechanism | Use when | Cost / caveat |
|---|---|---|
| `@media (prefers-color-scheme)` | No stored preference; zero-JS default | Cannot express a user override alone |
| `data-theme` attribute | Manual lock or "system" hand-back | Requires pre-paint script to avoid flash |
| `@layer` ordering | Multiple token sources coexist | Layer order must be declared once, globally |
| Specificity (`:not()` guards) | Media query must yield to attribute | Fragile if attribute values drift from CSS selectors |

### Resolution Precedence

Treat theme as independent signals reconciled in one strict order; never let two mechanisms compete.

| Priority | Signal | Readable by |
|---|---|---|
| 1 | `theme` cookie | server + client |
| 2 | `localStorage.theme` | client |
| 3 | `prefers-color-scheme: dark` | browser |
| 4 | implicit light | — |

- Every resolver must early-return if `data-theme` is already present on `<html>`, so a server-stamped value always wins over the client script (src: css-architecture.com/advanced-theming-dark-mode-implementation/ssr-hydration-fallback-chains/streaming-ssr-and-theme-injection-order).
- Keep `prefers-reduced-motion` out of the theme decision: it may change *how* the theme applies, never *which* theme is committed or persisted.

### Runtime Switching Contract

```javascript
const root = document.documentElement;

export function setTheme(mode) { // 'light' | 'dark' | 'system'
  if (mode === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', mode);
  localStorage.setItem('theme', mode);
  document.cookie = `theme=${mode};path=/;max-age=31536000;SameSite=Lax`;
}
```

- One synchronous attribute write on `document.documentElement` is the entire switch. Never toggle classes on `<body>`, never restyle components, never write inline styles.
- Persist to `localStorage` and the cookie in the same call so client and SSR agree on the next load.
- OS `change` events need no CSS work when `data-theme` is absent — `@media` already handles it. A `matchMedia('(prefers-color-scheme: dark)')` listener exists only to notify JS consumers (canvas, charts) to redraw.
- Suppress transitions on first paint: apply a `theme-transition` class only after the first frame, or the initial resolve animates from the wrong palette.
- Never transition geometry tokens; only paint tokens may animate (src: css-architecture.com/advanced-theming-dark-mode-implementation/theme-transition-motion-performance).

## FOUC & SSR Hydration

- Resolve the theme in a **blocking inline `<script>` in `<head>`, before the framework bundle**, and set `data-theme` on `document.documentElement`. Never resolve inside `useEffect` / `onMounted` — that runs after hydration and produces a 200–600 ms wrong-theme window on mobile.
- Wrap the resolver in an IIFE and a `try/catch`: private browsing and CSP can throw on `localStorage`; on failure, fall through to the `@media` block or the default.
- Inject compiled tokens as a **critical inline stylesheet** in `<head>` before any external stylesheet link.
- Guard the media query with `:root:not([data-theme])` so the system preference applies only when no explicit attribute exists; without it, `[data-theme="dark"]` and the media block collide during the inline-script window.
- Write the cookie server-side before render so the SSR payload already carries the attribute; a missing server-side `data-theme` forces a client mutation of `document.documentElement` and emits hydration warnings.

```html
<script>
  (function () {
    try {
      var cookie = document.cookie.match(/(?:^|;\s*)theme=([^;]+)/);
      var stored = localStorage.getItem('theme');
      var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      var theme = (cookie && cookie[1]) || stored || (prefersDark ? 'dark' : 'light');
      document.documentElement.setAttribute('data-theme', theme);
    } catch (_) { /* storage blocked — rely on @media fallback */ }
  })();
</script>
```

```css
:root { --color-surface: #ffffff; --color-text: #0a0a0a; color-scheme: light; }

@media (prefers-color-scheme: dark) {
  :root:not([data-theme]) { --color-surface: #0f0f0f; --color-text: #f5f5f5; }
}
[data-theme="dark"] { --color-surface: #0f0f0f; --color-text: #f5f5f5; color-scheme: dark; }
```
(src: css-architecture.com/ssr-hydration-fallback-chains, css-architecture.com/handling-ssr-hydration-mismatches-in-dark-mode)

### Streaming SSR: Injection Order

- Put the resolver in the document shell (head template), emitted **before** `renderToPipeableStream` starts writing the body. The shell lands in the first flushed packet regardless of component render time (src: css-architecture.com/advanced-theming-dark-mode-implementation/ssr-hydration-fallback-chains/streaming-ssr-and-theme-injection-order).
- Keep the resolver out of the component tree entirely: a script rendered by the tree is subject to streaming order, may be reordered or deferred, will not run inside an unresolved `Suspense` boundary, and triggers hydration mismatch warnings.
- Set `color-scheme` in the shell alongside `data-theme` so UA-rendered surfaces (form controls, scrollbars, canvas defaults) match the theme from first paint.

```javascript
export const headShell = (theme) => `<!DOCTYPE html>
<html lang="en"${theme ? ` data-theme="${theme}"` : ''}>
<head><meta charset="utf-8">
<script>
(function(){var r=document.documentElement;if(r.getAttribute('data-theme'))return;
try{var s=localStorage.getItem('theme');r.setAttribute('data-theme',
s==='light'||s==='dark'?s:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));}
catch(e){r.setAttribute('data-theme','light');}})();
</script>
<link rel="stylesheet" href="/assets/main.css">
</head><body><div id="root">`;
```

```jsx
// Wrong: part of the tree, may flush after content, participates in hydration.
function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: resolverSource }} />;
}
// Right: the shell owns it; the tree never sees it.
```

### Cookie Contract

- The cookie is the only signal readable by both server and client; `localStorage` is client-only and cannot influence the first HTML packet.
- Write it server-side before render with the same name, path and value domain the client resolver reads (`theme=light|dark`), so SSR markup and the inline script agree.
- Validate the cookie value against an allow-list before stamping it into markup; an unvalidated value is an injection vector into the `data-theme` attribute.
- Must be readable by JS: no `HttpOnly`. Use `path=/; SameSite=Lax` and a long `max-age` — a theme preference is not session state.
- If the cookie is absent, omit `data-theme` from the shell entirely and let `@media (prefers-color-scheme)` drive the first paint (src: css-architecture.com/handling-ssr-hydration-mismatches-in-dark-mode).

## High Contrast & Forced Colors

Forced-colors mode overrides author colours wholesale; author rules that set `background-image`, `box-shadow`, or rely on colour alone are stripped or ignored (src: developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors).

- Declare `color-scheme: light dark` (or the per-theme value) so UA surfaces — form controls, scrollbars, canvas defaults — match the active theme from the first frame.
- Support `@media (forced-colors: active)`: drop shadows, gradients and background images, and restore affordances with borders, since the OS removes the decorative cues that carried them.
- Use system colour keywords (`Canvas`, `CanvasText`, `ButtonFace`, `ButtonText`, `Highlight`, `HighlightText`, `GrayText`, `LinkText`) instead of palette values inside the block; they track the user's chosen contrast setting.
- `forced-color-adjust: none` is reserved for brand marks and data visualisation that must keep their identity — never for text, borders, or interactive affordances.
- Never encode state in colour alone; pair it with a border, weight, icon, or `aria` state so it survives forced colors and low vision.
- Guarantee a visible focus ring in both themes and in forced colors: `outline: 3px solid Highlight` with `outline-offset` so it is not clipped by overflow.
- Honour `@media (prefers-contrast: more)` by thickening borders and raising text weight rather than swapping palettes.

```css
@media (forced-colors: active) {
  .card { border: 1px solid CanvasText; box-shadow: none; background-image: none; }
  .btn  { border: 1px solid ButtonText; }
  .btn:focus-visible { outline: 3px solid Highlight; outline-offset: 2px; }
  .brand-mark { forced-color-adjust: none; } /* brand identity only */
}

@media (prefers-contrast: more) {
  .card { border-width: 2px; }
  .muted { color: CanvasText; }
}
```

## Audit Checklist

- Grep component CSS for hex literals and primitive references — zero tolerance.
- Confirm every SVG diagram colour has an audited dark counterpart; single-colour icons use `currentColor`.
- Toggle the theme and verify canvas/chart pixels repaint in place without instance rebuild.
- Load with JS disabled: `@media` must still produce a correct, non-flashing first paint.
- Verify SSR HTML already carries `data-theme` and emits no hydration mismatch warning.
- Check contrast in both themes: 4.5:1 body text, 3:1 large text and UI boundaries.
- Emulate `forced-colors: active` and Windows high contrast; confirm borders, focus rings and state indicators survive.