# Design Tokens, Naming Conventions & Houdini @property

## Token Taxonomy & Layer Boundaries

- Enforce exactly three tiers with **strict one-way dependency flow**: **Primitive → Semantic → Component**. Bidirectional references and cross-layer mutations create circular dependencies that break build-time optimization and runtime predictability (src: css-architecture.com/design-system-token-fundamentals-naming-conventions).
- Never let a component reference a primitive directly. Components consume semantic aliases so one edit repoints every consumer without touching component CSS (src: css-architecture.com/design-system-token-fundamentals-naming-conventions, css-architecture.com/…/spacing-layout-tokens).
- Never collapse tiers. Without the split, every team redefines "large text" independently (one team's `20px`, another's `1.25rem` literal, a third's diverged Sass variable) and a design refresh becomes a repo-wide search-and-replace instead of a two-line token change.
- Author primitives in JSON as the sole authoritative source; keep **zero** hardcoded values in component CSS (src: css-architecture.com/…/spacing-layout-tokens).

| Tier | Stores | Example | May reference |
|---|---|---|---|
| Primitive | Raw, unopinionated values (hex, px, ms) — immutable foundation | `--ds-blue-500: #3b82f6` | nothing |
| Semantic | Contextual usage / intent | `--ds-color-action-primary: var(--ds-blue-500)` | primitives |
| Component | Localized overrides via cascade | `.component--compact { --ds-spacing-container-padding: 0.5rem }` | semantics |

- This separation isolates raw values from contextual usage and enables theme switching and platform adaptation without breaking component contracts (src: css-architecture.com/design-system-token-fundamentals-naming-conventions).
- Wrap generated token declarations in `@layer tokens` to fix their cascade position; overrides then land in a later layer explicitly instead of colliding with component `var()` chains (src: css-architecture.com/…/spacing-layout-tokens).
- Build with `outputReferences: true` so output preserves `var(--space-4)` chains instead of resolving to `1rem`; resolved literals destroy runtime inspectability and the dependency graph (src: css-architecture.com/…/spacing-layout-tokens).
- Declare cross-cluster dependencies as comments at the consumption site so the graph stays auditable (src: css-architecture.com/…/spacing-layout-tokens).

## Naming Conventions

### Namespace & Schema

- Use hyphenated, lowercase namespace identifiers (e.g. `--ds-color-surface-primary`) for predictability, IDE autocomplete, and cross-team alignment.
- Reserve explicit prefixes for system boundaries: `--ds-` for core design-system tokens, `--theme-` for environmental overrides; namespace component tokens by component. Namespacing the registry also prevents collisions with application-level custom properties.
- Use **category-type-item (CTI)** attribute ordering and emit kebab-case names (`name/cti/kebab`).
- Integrate spacing/layout and typography scales into the **same** naming schema as color. Consistency across property domains eliminates cognitive overhead and keeps resolution deterministic regardless of consuming framework.
- Group related scalars under a shared group name rather than inventing a composite type: `text.heading-md.size`, `text.heading-md.leading`, `text.heading-md.tracking`.
- Name tokens by **semantic role**, never by their numeric value (`--ds-font-weight-heading`, not `--ds-font-weight-560`).
- Lock the pattern in lint config so drift fails CI (see Validation & Quality Gates).

### Primitive Keys

- Use dimensionless integer keys at the primitive tier (`100`, `200`, `400`, `800`). They encode scale position without locking units; switching a 4px base to 5px edits one mapping and leaves all aliases stable (src: css-architecture.com/…/responsive-spacing-naming).
- Leave gaps in the sequence (no `500`, no `700`) so steps can be inserted later without renumbering (src: css-architecture.com/…/responsive-spacing-naming).
- Base the scale on integer multipliers of one base unit (4px or 8pt grid) so every gap, margin, and padding traces to one auditable source (src: css-architecture.com/…/spacing-layout-tokens).
- Keep scale parameters **unitless** (`--scale-base-px: 16`, `--scale-ratio: 1.25`) so `calc()` multiplication does not raise unit-type errors.

### Semantic Segments

- Separate magnitude, spatial role, and viewport context into distinct segments: `--space-{role}-{viewport}` (src: css-architecture.com/…/responsive-spacing-naming).
- Name fluid anchors `--ds-space-fluid-{scale}-min` / `-max` in a dedicated primitive block; never inline min/max literals into downstream `clamp()` calls (src: css-architecture.com/…/fluid-clamp-container-queries).

### Anti-Patterns

- **Combinatorial naming.** Never mint tokens for every possible combination (`--text-button-primary-hover-sm`). Registries grow past maintainability and designers stop trusting that the system reflects reality.
- **Literals at the call site.** Never write `font-size: 20px` or `1.25rem` in component CSS; reference a semantic token.

## Token Source Format (W3C DTCG JSON)

- Store tokens as JSON in the W3C Design Tokens Community Group format (`$value` / `$type`) so the registry stays toolchain-agnostic, and validate against a JSON Schema **before** compilation.
- Export from the design tool (Figma Tokens / Tokens Studio) into `tokens/typography.json`; treat the export as the single source of truth.
- Annotate every token with `$type` so Style Dictionary v4 consumes it directly (src: css-architecture.com/…/responsive-spacing-naming).

```json
{
  "space": {
    "100": { "value": "4px",  "$type": "dimension" },
    "200": { "value": "8px",  "$type": "dimension" },
    "400": { "value": "16px", "$type": "dimension" },
    "800": { "value": "32px", "$type": "dimension" },
    "1600": { "value": "64px", "$type": "dimension" }
  },
  "space-stack": {
    "sm": { "value": "{space.200}", "$type": "dimension" },
    "md": { "value": "clamp(0.5rem, 0.375rem + 0.625vw, 1rem)", "$type": "dimension" },
    "lg": { "value": "{space.800}", "$type": "dimension" }
  }
}
```
(src: css-architecture.com/…/responsive-spacing-naming)

```json
{
  "font": {
    "size": {
      "base": { "$value": "16px", "$type": "dimension" },
      "scale-ratio": { "$value": "1.25", "$type": "number" }
    },
    "weight": {
      "regular": { "$value": "400", "$type": "fontWeight" },
      "bold": { "$value": "700", "$type": "fontWeight" }
    }
  }
}
```

## Build Pipeline

- Export tokens → define the modular scale → compile to CSS custom properties via a transform pipeline. Never hand-edit compiled output.
- Register transforms with explicit matchers (`attribute/cti`, `name/cti/kebab`, plus domain transforms) and emit one platform file per domain.

```javascript
const StyleDictionary = require('style-dictionary');

StyleDictionary.registerTransform({
  name: 'typography/css-fluid',
  type: 'value',
  transitive: true,
  matcher: (t) => t.attributes.category === 'font' && t.attributes.type === 'size',
  transformer: (t) => {
    const rem = parseFloat(t.value) / 16;
    const min = (rem * 0.85).toFixed(4);
    const max = (rem * 1.15).toFixed(4);
    return `clamp(${min}rem, ${rem}rem + 0.5vw, ${max}rem)`;
  }
});

module.exports = {
  source: ['tokens/**/*.json'],
  platforms: { css: {
    transformGroup: 'css',
    transforms: ['attribute/cti', 'name/cti/kebab', 'typography/css-fluid'],
    options: { outputReferences: true },
    buildPath: 'dist/css/',
    files: [{ destination: 'typography.css', format: 'css/variables' }]
  }}
};
```

## CSS Implementation

```css
/* Global scope: primitive & semantic resolution */
:root {
  --ds-blue-500: #3b82f6;
  --ds-color-action-primary: var(--ds-blue-500);
  --ds-spacing-4: 1rem;
  --ds-spacing-container-padding: var(--ds-spacing-4);
  --ds-shape-surface-radius: 0.5rem;
}

/* Component scope: consume semantics, supply fallbacks */
.component {
  padding: var(--ds-spacing-container-padding, 1rem);
  background-color: var(--ds-color-action-primary);
  border-radius: var(--ds-shape-surface-radius, 0.5rem);
}

/* Overrides via cascade layer — no specificity inflation */
@layer component-overrides {
  .component--compact { --ds-spacing-container-padding: 0.5rem; }
}
```

- Override tokens inside `@layer`, never by raising selector specificity (src: css-architecture.com/design-system-token-fundamentals-naming-conventions).

```css
/* @depends: --space-4, --space-6 — tokens/spacing.json primitive layer */
/* @depends: --type-leading-normal — tokens/typography.json */
.content-stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-block-stack);              /* → --space-6 */
  padding-inline: var(--space-layout-gutter); /* → --space-8 */
  line-height: var(--type-leading-normal);    /* cross-cluster: typography */
}
```
(src: css-architecture.com/…/spacing-layout-tokens)

## Fluid Tokens: `clamp()` Interpolation

### Endpoints & Anchors

- Define two fixed endpoints per token — MIN at the narrowest useful viewport, MAX at the widest — then compute PREFERRED as `intercept + slope * 1vw` (src: css-architecture.com/…/fluid-clamp-container-queries).
- Store min/max **with their viewport boundaries** in the token registry (`{ "value": "16px", "viewport": "320px" }`), not in CSS (src: css-architecture.com/…/fluid-clamp-container-queries).
- Decouple anchors from the computed expression: updating one anchor regenerates all fluid tokens without auditing consumers (src: css-architecture.com/…/fluid-clamp-container-queries).

```css
:root {
  --ds-space-fluid-md-min: 1rem;   /* 16px at 320px */
  --ds-space-fluid-md-max: 2rem;   /* 32px at 1440px */
}
```

### Interpolation Math

- Compute the slope explicitly; this is where most implementations go wrong (src: css-architecture.com/…/fluid-clamp-container-queries).
- Convert px → rem against the root size first (`16/16 = 1rem`, `24/16 = 1.5rem`), then interpolate linearly between the two viewport boundaries and emit `clamp(minRem, intercept + slopeVw, maxRem)`.

```
slope_vw      = (max_rem - min_rem) / (max_vp_px - min_vp_px) * 100
intercept_rem = min_rem - slope_vw * (min_vp_px / 100)
```

- Retain a `rem` term inside every fluid expression to preserve zoom awareness (src: css-architecture.com/…/container-query-aware-spacing).
- Prefer `clamp()` over breakpoint ladders: it removes breakpoint-driven layout shift and keeps one declaration per token.
- **Anti-pattern:** hardcoding `vw` slopes per component. Derive them from tokens at build time.

### Viewport-Relative vs Container-Relative

| Criterion | Viewport `clamp()` + `vw` | Container `cqi` |
|---|---|---|
| Scales against | Browser viewport | Nearest applicable container |
| Same component in sidebar vs main column | Identical value — viewport cannot distinguish | Different values from one declaration (12px sidebar, 24px main) |
| Zoom awareness | Preserve via `rem` term | Preserve via `rem` term |
| Prerequisite | Breakpoint anchors | Established container context |
| Cost | None | Containment side effects |

## Modular Type Scale

### Ratio Selection

| Ratio | Name | Use when |
|---|---|---|
| 1.25 | Major Third | Dense data UIs; gentler ramp, more steps fit before illegibility |
| 1.333 | Perfect Fourth | Marketing/editorial; establishes hierarchy faster |
| 1.5 | Perfect Fifth | Few, high-contrast steps; large display ranges |

### Step Generation

- Derive every step from `--scale-base-px` and `--scale-ratio`; never hardcode step values.
- Use `calc(pow(var(--scale-ratio), N) * 1rem)`; `N` may be negative for sub-base steps. `pow()` inside `calc()` is supported since late 2023 — ship a build-time fallback for older targets.
- Emit companion `--line-height-*` and `--letter-spacing-*` tokens for every size step so the three scales stay consistent.

```css
:root {
  --scale-base-px: 16;   /* unitless — consumed only by calc() */
  --scale-ratio: 1.25;   /* Major Third */

  --font-size-xs:   calc(pow(var(--scale-ratio), -2) * 1rem); /* ≈ 0.64rem */
  --font-size-sm:   calc(pow(var(--scale-ratio), -1) * 1rem); /* ≈ 0.80rem */
  --font-size-base: 1rem;
  --font-size-md:   calc(pow(var(--scale-ratio),  1) * 1rem); /* ≈ 1.25rem */
  --font-size-xl:   calc(pow(var(--scale-ratio),  3) * 1rem); /* ≈ 1.953rem */
  --font-size-3xl:  calc(pow(var(--scale-ratio),  5) * 1rem); /* ≈ 3.052rem */
}
```

## Line-Height & Letter-Spacing Pairing

- Three independent scales (size × leading × tracking) yield ~900 combinations of which ~8 are correct. Bundle them so only the correct ones are reachable.
- Define each role as three scalar tokens under one group; emit **one utility class per set** and make that class the enforcement mechanism.
- Choose leading by role, never by a global rule: the size→leading relationship is non-linear, so one ratio across the scale produces cramped headings or airy captions.
- Set tracking negative for large sizes, positive for small sizes.
- **Anti-pattern:** pairing at the call site. A component that applies `.text-heading-md` cannot accidentally combine a heading size with body leading, because the pairing is not expressed there at all.

```css
/* Generated from the token set — do not hand-edit. */
.text-heading-md {
  font-size: var(--ds-text-heading-md-size);
  line-height: var(--ds-text-heading-md-leading);
  letter-spacing: var(--ds-text-heading-md-tracking);
}
.text-body {
  font-size: var(--ds-text-body-size);
  line-height: var(--ds-text-body-leading);
  letter-spacing: var(--ds-text-body-tracking);
}
```

## Variable Font Axes as Tokens

- Treat continuous variable-font axes (weight, width, grade) as tokenised design decisions, not call-site numbers (src: css-architecture.com/…/variable-font-axis-tokens-and-fallback-metrics).
- Tokenise only the axis stops the design system actually uses; never expose the full 100–900 range as ad-hoc values.
- Tokenise an axis only where the design genuinely varies it (e.g. width); do not create tokens for unused axes.
- Never let components pick raw numbers: with a variable font, one component using `550` and another `560` is imperceptible in isolation, visible when adjacent, and undetectable by tooling as "the same thing" (src: css-architecture.com/…/variable-font-axis-tokens-and-fallback-metrics).
- Prefix with the system namespace and axis (`--ds-font-weight-*`, `--ds-font-width-*`).

```css
:root {
  /* Weight axis — named stops, not arbitrary numbers at the call site. */
  --ds-font-weight-body: 400;
  --ds-font-weight-medium: 500;
  --ds-font-weight-heading: 560;
  --ds-font-weight-strong: 700;

  /* Width axis — only where the design genuinely varies it. */
  --ds-font-width-normal: 100;
}

.heading {
  font-weight: var(--ds-font-weight-heading);
  font-variation-settings: 'wght' var(--ds-font-weight-heading),
                           'wdth' var(--ds-font-width-normal);
}
```

## Houdini `@property` Registration

- Unregistered custom properties are `<declaration-value>`: any token string parses, so `--ds-space-md: nope` is stored verbatim and silently poisons every downstream `var()` chain. Register tokens that need type checking, interpolation, or scoped inheritance.
- `initial-value` is mandatory unless `syntax: "*"`.

```css
@property --ds-color-action-primary {
  syntax: "<color>";
  inherits: true;
  initial-value: #3b82f6;
}
@property --ds-font-weight-heading {
  syntax: "<number>";
  inherits: true;
  initial-value: 560;
}
@property --ds-spacing-container-padding {
  syntax: "<length>";
  inherits: false;
  initial-value: 1rem;
}
```

- Typed syntax is what makes `transition: --ds-color-action-primary 200ms` interpolate; unregistered properties flip discretely at the 50% mark.
- A value that fails the syntax is rejected at computed-value time and falls back to `initial-value` — a typed token fails loudly instead of corrupting consumers.
- Use `inherits: false` for component-local overrides that must not leak to descendants; use `inherits: true` for themeable semantic tokens.
- Registration is global and **not** cascade-layered: emit exactly one `@property` per token from the tokens build output and never re-register a name in component CSS.
- Generate registrations from the same DTCG source: `$type: color` → `<color>`, `dimension` → `<length>`, `number` / `fontWeight` → `<number>`.
- For runtime registration use `CSS.registerProperty({ name, syntax, inherits, initialValue })`; it throws if the name is already registered with different attributes, so guard the call.
- Browsers without `@property` ignore the rule and the custom property still resolves untyped — keep `var()` fallbacks and never make correctness depend on registration.

## Validation & Quality Gates

- Validate token JSON against a schema before compilation; fail the build on missing `$type` or unresolvable references.
- Lock the naming pattern (`--ds-*`, CTI, kebab-case) in lint config so drift fails CI.
- Ban raw `font-size` / `line-height` declarations outside generated utilities.
- Assert zero hardcoded values in component CSS and zero direct primitive references from component selectors.
- Assert `outputReferences: true` in the emitted CSS: `var(--…)` chains must survive the build.