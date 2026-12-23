## Color Palette Architecture

### Three-Tier Token Hierarchy

Enforce exactly three tiers. Never collapse them.

| Tier | Holds | May reference | May be used by |
|---|---|---|---|
| Primitive | Raw values (HEX/HSL/OKLCH), no context | Nothing | Semantic tier only |
| Semantic | UI intent/state (`--color-{intent}-{state}`) | Primitives | Component tier, app code |
| Component | Scoped aliases (`--button-bg-primary`) | Semantics | That component only |

- Do isolate raw values first (`--primitive-blue-600: #2563eb;`) and never apply them to components.
- Do map every semantic token to a primitive that has a guaranteed contrast ratio.
- Do use the schema `--color-<category>-<state>-<variant>` and enforce it with `@layer` declarations.
- Never hardcode values in components; hardcoding is the root cause of contrast drift during theme changes.

```json
{
  "color": {
    "primitive": {
      "blue":    { "500": { "value": "#0055FF", "type": "color" } },
      "neutral": { "900": { "value": "#111111", "type": "color" } }
    },
    "semantic": {
      "action":  { "primary": { "value": "{color.primitive.blue.500}" } },
      "surface": { "default": { "value": "{color.primitive.neutral.900}" } }
    },
    "component": {
      "button": { "bg": { "primary": { "value": "{color.semantic.action.primary}" } } }
    }
  }
}
```
(src: css-architecture.com/color-palette-architecture)

### Build Pipeline

- Do compile tokens with Style Dictionary; normalize color formats (HSL/RGB fallbacks) and scope theme contexts at build time, not by hand.
- Do emit `outputReferences: true` so semantic→primitive references survive compilation.
- Do emit one file per theme with an explicit selector, including dark-mode inversion rules.
- Do publish versioned, tree-shakable CSS modules.

```javascript
const StyleDictionary = require('style-dictionary');
module.exports = {
  source: ['tokens/**/*.json'],
  platforms: {
    css: {
      transformGroup: 'css',
      buildPath: 'dist/css/',
      files: [
        { destination: 'tokens.css',      format: 'css/variables',
          options: { outputReferences: true, selector: ':root, [data-theme="light"]' } },
        { destination: 'tokens.dark.css', format: 'css/variables',
          options: { outputReferences: true, selector: '[data-theme="dark"]' } }
      ]
    }
  }
};
```
(src: css-architecture.com/color-palette-architecture)

### Standard Workflow

1. Extract primitive values from Figma/design-token JSON export.
2. Map semantic intent using strict naming (`--color-{intent}-{state}`).
3. Compile to CSS variables via Style Dictionary with format normalization.
4. Run automated contrast + orphan-token checks in CI **before merge**.
5. Publish versioned CSS modules.

Never merge a palette change without steps 4–5.

## Perceptually Uniform Scales with OKLCH

Build primitive ramps (steps 50–900) in `oklch()` before any semantic mapping.

- Do fix hue `H` and chroma `C`, then vary only lightness `L`. Hue and chroma are independent of `L` in OKLab, so the ramp reads as one family.
- Do pick `H` by matching the brand swatch in DevTools (`oklch(0.5 0.18 295)`), and keep `C` in the 0.10–0.22 range for saturated colors.
- Do record `H` and `C` as constants in the token source of truth.
- Never build ramps in HSL: steps drift toward gray or gain unexpected warmth.

| Stop | 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 |
|---|---|---|---|---|---|---|---|---|---|---|
| `L` | 0.97 | 0.93 | 0.84 | 0.73 | 0.62 | 0.51 | 0.41 | 0.31 | 0.21 | 0.13 |

- Treat these stops as calibrated, not arbitrary: they keep ΔE2000 between adjacent stops within a ±2 band, so no single jump looks disproportionate. Human lightness sensitivity is not fully linear even in OKLab (upper range compresses), so do not substitute evenly spaced arithmetic values.
- Do emit `oklch()` declarations with hex fallbacks behind `@supports`.
- Do handle out-of-gamut stops explicitly (reduce chroma at extreme `L`) rather than letting the browser clip them.

```javascript
const HUE = 295, CHROMA = 0.18; // record in token source-of-truth
const STOPS = { 50:0.97, 100:0.93, 200:0.84, 300:0.73, 400:0.62,
                500:0.51, 600:0.41, 700:0.31, 800:0.21, 900:0.13 };
```
(src: css-architecture.com/building-perceptually-uniform-color-scales-with-oklch)

## Semantic Tokens for Accessibility

### Implementation

- Do define semantic tokens as `var()` references to primitives, never as literal values.
- Do wrap tokens in `@layer design-tokens` and component rules in `@layer components` so cascade order is deterministic.
- Do supply fallback chains in `var()` for legacy support.
- Do validate light and dark modes **independently**; a pair that passes in one can fail in the other.

```css
@layer design-tokens {
  :root {
    --primitive-slate-100: #f1f5f9;
    --primitive-slate-900: #0f172a;
    --primitive-blue-600: #2563eb;
    --color-bg-surface:     var(--primitive-slate-100);
    --color-text-primary:   var(--primitive-slate-900);
    --color-action-primary: var(--primitive-blue-600);
  }
  [data-theme="dark"] {
    --color-bg-surface:     var(--primitive-slate-900);
    --color-text-primary:   var(--primitive-slate-100);
    --color-action-primary: #60a5fa; /* blue-400: ~7.0:1 on dark */
  }
}
@layer components {
  .btn--primary { background-color: var(--color-action-primary, #2563eb); }
}
```

Worked case: `#2563eb` (blue-600) reaches only ~4.1:1 against `#0f172a` — a WCAG AA failure. `#60a5fa` (blue-400) reaches ~7.0:1, satisfying AA and AAA. Re-point the semantic token per theme rather than adjusting the component.
(src: css-architecture.com/how-to-structure-semantic-color-tokens-for-accessibility)

### Migration from Hardcoded Values

1. Inventory hardcoded hex in components.
2. Promote each to a primitive.
3. Introduce the semantic alias.
4. Replace component usage with the semantic token.
5. Add the pair to the contrast gate (below) before deleting the old value.

## Generating Accessible Colour Pairs (WCAG 2.2 + APCA)

Generate the full set of permitted pairings and score every one, instead of spot-checking where contrast is noticed. The output answers "may I put this text on this surface" before anything renders.

### Step 1 — Classify roles into text and surface

- Do treat an explicit `$extensions` role as authoritative and the name pattern only as a fallback.
- Never rely on the name pattern alone: it breaks the first time a token is named unconventionally. The pattern exists so unannotated systems still produce useful output while annotation is added incrementally.

```javascript
// scripts/pairs/classify.mjs
export function classify(manifest) {
  const text = [], surface = [];
  for (const [name, token] of Object.entries(manifest)) {
    if (token.$type !== 'color') continue;
    const role = token.$extensions?.['com.ds.role'];
    if (role === 'text'    || /-text-|-on-/.test(name))   text.push(name);
    else if (role === 'surface' || /-surface-|-bg-/.test(name)) surface.push(name);
  }
  return { text, surface };
}
```

### Step 2 — Declare intended pairs

- Do declare the permitted text→surface pairs explicitly. The declaration is written design intent and doubles as documentation.
- Never score the full text × surface cross product: most combinations are meaningless and the report goes unread.
- Treat adding a text role without adding it to the pair list as an incomplete change.

```json
{
  "pairs": [
    { "text": "--ds-color-text-primary",   "on": ["--ds-color-surface-default", "--ds-color-surface-raised"] },
    { "text": "--ds-color-text-secondary", "on": ["--ds-color-surface-default", "--ds-color-surface-raised"] },
    { "text": "--ds-color-text-danger",    "on": ["--ds-color-surface-default", "--ds-color-surface-danger"] },
    { "text": "--ds-color-on-action",      "on": ["--ds-color-action-primary", "--ds-color-action-hover"] }
  ]
}
```

### Steps 3–5 — Score, emit, gate

- Do score with WCAG 2 contrast first (pass/fail thresholds).
- Do score with APCA as a **second signal**, not a replacement: it catches cases WCAG's uniform ratio misses.
- Do emit the scored table as an artifact and gate CI on it.

## Validation Gates

| Gate | Tooling | Blocks merge on |
|---|---|---|
| Contrast pairs | WCAG 2 ratio + APCA Lc over declared pairs | Any declared pair below target |
| Orphan tokens | Token manifest scan | Unused/undefined references |
| Runtime audit | `pa11y-ci` over Storybook | Any page with issues |

```yaml
- name: Validate Accessibility Compliance
  run: |
    npm run build:storybook
    npx pa11y-ci --config .pa11yci.json --reporter json > audit-results.json
    node -e "
      const r = require('./audit-results.json');
      const fails = r.filter(p => p.issues.length > 0);
      if (fails.length) { console.error(JSON.stringify(fails, null, 2)); process.exit(1); }
    "
```
(src: css-architecture.com/how-to-structure-semantic-color-tokens-for-accessibility)

## Anti-Patterns

- **Anti-pattern:** Applying `--primitive-*` directly in component CSS. Bypasses intent and breaks on theme swap.
- **Anti-pattern:** Building ramps in HSL. Steps drift gray/warm; use OKLCH with fixed `H`/`C`.
- **Anti-pattern:** Validating only light mode. Re-validate every semantic token per theme.
- **Anti-pattern:** Scoring the whole text × surface cross product. Declare intended pairs only.
- **Anti-pattern:** Name-pattern-only role detection. Use `$extensions` role as the source of truth.
- **Anti-pattern:** Treating APCA as a substitute for WCAG. Use it as a second signal.
- **Anti-pattern:** Adding a text/surface role without registering its pairs. Incomplete change.
- **Anti-pattern:** Hand-editing compiled CSS variables. Regenerate from tokens via Style Dictionary.