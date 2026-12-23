# Multi-Brand Layering, Overrides & Contract Versioning

## Layer Model & Ownership Boundaries

Define exactly four layers and enforce one-way dependency: primitives → semantic → component → tenant. (src: css-architecture.com/multi-brand-theming-white-label-token-architecture)

| Layer | Role | Who edits |
|---|---|---|
| Primitives | Shared raw palette/scale (`--ds-blue-500`) | Design-system team only |
| Semantic | Brand dialect (`--ds-color-action-primary`) | Brand team only |
| Component | Component-scoped public surface (`--btn-radius`) | Component owner, via contract |
| Tenant | Accent-level adjustments permitted by the contract | Tenant/brand ops |

- Brand teams never touch primitives; tenant teams never make brand-level decisions. (src: css-architecture.com/multi-brand-theming-white-label-token-architecture)
- The primitive→semantic→component hierarchy is load-bearing: if a component reads `--ds-blue-500` instead of `--ds-color-action-primary`, the brand layer has nothing to intercept and every brand must fork every component. (src: css-architecture.com/multi-brand-theming-white-label-token-architecture)
- Treat token **names** as the contract; brands and tenants override names, never declarations.
- Enforce the contract in CI at build time, never in review. An absent token makes a component referencing `--ds-color-action-primary` fall back silently to a browser default and surface in production, not in the design-ops PR. (src: css-architecture.com/multi-brand-theming-white-label-token-architecture; css-architecture.com/theme-contract-versioning)
- Never fork a component or the design system to satisfy one tenant or client: two forks become five and the shared library stops being shared. One codebase, N validated override files. (src: css-architecture.com/multi-brand-theming-white-label-token-architecture/component-level-theme-overrides; css-architecture.com/white-label-token-overrides)

## Naming & Scoping Conventions

- Token names are the API surface: every name must communicate layer membership and prevent cross-layer coupling. (src: css-architecture.com/multi-brand-theming-white-label-token-architecture)
- Use dot-path notation so `color.action.primary` resolves identically from a flat `{ "color.action.primary": { "$value": "…" } }` file or a nested Style Dictionary tree. (src: css-architecture.com/versioning-theme-contracts-across-brands)
- Keep global contract tokens (`--ds-*`) in the `tokens` layer; component-local names (`--btn-*`) are declared in `:host` and mapped from globals with literal fallbacks.
- Never let a brand file introduce a new global token name that components do not declare in `:host`.
- Scope brand and tenant values with attributes on the root element, set server-side from subdomain/cookie/config. (src: css-architecture.com/multi-brand-theming-white-label-token-architecture)

```html
<html data-brand="alpha" data-tenant="acme">
```

- Scope tenant overrides by the compound selector `[data-brand][data-tenant]` so a tenant can never leak across brands. (src: css-architecture.com/multi-brand-theming-white-label-token-architecture)

## Cascade Layer Ordering

Once several brands override several components, "which declaration wins" must be a property of one declared list, not of specificity arithmetic. (src: css-architecture.com/…/scoping-brand-overrides-with-cascade-layers-per-component)

- Declare the parent layer order and every nested sub-layer order in one statement at the very top of the bundle entry point, before any rule content exists. That declaration is the only place precedence is set; later `@layer` blocks anywhere in the bundle join the named layer regardless of source order or bundler output. (src: css-architecture.com/multi-brand-theming-white-label-token-architecture/layering-brand-themes-with-cascade-layers)
- Put shared defaults in `base`/`tokens` so any `brand` or `tenant` rule for the same property wins automatically — even with an identical selector. No specificity arithmetic, no `!important`. (src: css-architecture.com/multi-brand-theming-white-label-token-architecture/layering-brand-themes-with-cascade-layers)
- Author components against semantic tokens only, inside `@layer components`.
- Route contract-wide brand overrides to `brand.global`; component-specific ones to the matching component sub-layer (`brand.button`, `brand.card`, …) so a file's precedence comes from the file it lives in, not from how its selector was written.
- Reserve the `tenant` layer for genuine exceptions; never use it as the default override channel.
- Prefer cascade layers over specificity games whenever a tenant override must always win.

```css
/* entry.css — the only place precedence is decided */
@layer reset, base, tokens, components, brand, tenant;

@layer brand { @layer global, button, card, nav, table; }
```

```css
@layer base {
  :root {
    --ds-color-action-primary: #0891b2;
    --ds-color-surface-default: #f1f5f9;
    --ds-border-radius-md: 8px;
  }
}
@layer brand {
  [data-brand="alpha"] { --ds-color-action-primary: #0ea5e9; }
}
@layer tenant {
  [data-brand="alpha"][data-tenant="acme"] { --ds-color-action-primary: #0369a1; }
}
```

```css
/* brands/acme/button.css */
@layer brand.button {
  [data-brand="acme"] {
    --btn-radius: 0;
    --btn-bg: var(--ds-color-brand-primary);
  }
}
```

Two brands writing to `brand.button` with identical selectors resolve by source order within that sub-layer — deterministic, because only one brand's file ships in a given bundle. (src: css-architecture.com/…/scoping-brand-overrides-with-cascade-layers-per-component)

**Anti-patterns:** raising specificity (`[data-brand][data-brand]`, `!important`) to win a cascade instead of fixing layer order; letting the bundler's import order determine precedence; dumping all brand overrides into one unlayered file.

## Choosing a Layering Strategy

Answer three questions before writing CSS: (1) which tokens are immutable across all brands and which are intentionally overridable; (2) where brand values win over base values and where they must never win; (3) how the build enforces those boundaries without manual audits. (src: css-architecture.com/multi-brand-theming-white-label-token-architecture/brand-theme-layering-strategies)

| Strategy | Build output | Precedence mechanism | Use when |
|---|---|---|---|
| A — Separate per-brand sheets | `dist/base.css` + `dist/themes/brand-*.css`; brand files import nothing | Source order of two `<link>`s | Brands deploy independently; server picks one theme file per request |
| B — Single sheet, `[data-brand]` scoped | One stylesheet, all brands | Selector specificity | Small brand count, no tenant layer |
| C — Cascade layers (`base, brand, tenant, components`) | One bundle, layered | Declaration order of `@layer` | Multiple brands + tenant overrides; need precedence without `!important` |

```html
<!-- Server sets brand slug from subdomain / cookie / config -->
<link rel="stylesheet" href="/dist/base.css">
<link rel="stylesheet" href="/dist/themes/brand-alpha.css">
```

- With Strategy A, never let a brand file import the base sheet or another brand's sheet; overrides only. (src: css-architecture.com/multi-brand-theming-white-label-token-architecture/brand-theme-layering-strategies)

## Component-Level Overrides & the Public Surface

- Escalate in this order: (1) confirm the requirement cannot be met by a brand-level token — most "this component must differ" requests are a missing semantic role; (2) declare a component-scoped token consumed by the component and listed in the contract; (3) only then consider a bounded public surface. (src: css-architecture.com/multi-brand-theming-white-label-token-architecture/component-level-theme-overrides)
- Declare the overridable surface explicitly and keep everything else private. The public surface is a reviewable commitment — that is what distinguishes it from a fork. (src: css-architecture.com/multi-brand-theming-white-label-token-architecture/component-level-theme-overrides)

```css
@layer components {
  .ds-button {
    --btn-radius: var(--ds-radius-md);         /* overridable */
    --btn-bg: var(--ds-color-action-primary);  /* overridable */
    border-radius: var(--btn-radius);
    background: var(--btn-bg);
    padding-block: var(--ds-space-inset-sm);   /* not overridable */
  }
}
@layer brand {
  [data-brand="acme"] { --btn-radius: 0; }     /* square-button requirement */
}
```

## Shadow DOM Token Contract (`:host` + `::part`)

Shadow DOM blocks selectors but lets custom properties through. Exploit that asymmetry deliberately: theme encapsulated components through inherited custom properties, never through selectors that reach inside. (src: css-architecture.com/…/overriding-tokens-inside-shadow-dom-with-host-and-part)

- Declare the component's **public token names** in `:host`, each with a literal fallback sourced from the global layer. That single block publishes the contract and supplies defaults.
- Consume only local names inside the shadow root. Never consume `--ds-*` globals directly in component internals.
- Let a page theme the component by setting the global token; let a brand theme it by setting the component token. Never require either to know the other's name.
- Use `:host()` for state that lives on the host element itself; use `:host-context()` sparingly — it couples the component to ancestor markup.
- Expose `::part` only when structure must be reachable from outside. Prefer a token override.

```css
/* ds-button.css — inside the shadow root */
:host {
  --btn-bg: var(--ds-color-action-primary, #2563eb);
  --btn-fg: var(--ds-color-on-action, #ffffff);
  --btn-radius: var(--ds-radius-md, 6px);
  display: inline-block;
}
button {
  background: var(--btn-bg);
  color: var(--btn-fg);
  border-radius: var(--btn-radius);
  border: 0; padding: 0.5rem 1rem; font: inherit;
}
```

Custom properties inherit, so a declaration on the document root reaches every `ds-button` host and overrides the `:host` declaration at the host. Nothing depends on internal markup, so internals stay free to change. (src: css-architecture.com/…/overriding-tokens-inside-shadow-dom-with-host-and-part)

```css
/* brands/acme.css — no component class names appear here */
@layer brand {
  [data-brand="acme"] {
    --btn-radius: 0;
    --btn-bg: var(--ds-color-brand-primary);
  }
}
```

**Anti-patterns:** brand sheets referencing component class names or tag selectors (breaks encapsulation, pins markup); adding `::part` hooks "just in case" instead of exposing a token; omitting the literal fallback so isolated component usage renders unstyled.

## Per-Tenant Runtime Theming

Build the base design system once, deploy once, cache aggressively; deliver tenant values as a thin delta at request time. (src: css-architecture.com/…/per-tenant-runtime-theming)

| Strategy | Mechanism | Choose when | Cost |
|---|---|---|---|
| A: `data-tenant` + per-tenant CSS file | Server stamps `<html data-tenant="acme">`, links `/themes/acme.css` containing a resolved `[data-tenant="acme"]` block | Tenants few and stable; static hosting; aggressive CDN caching wanted | Cache keys multiply; any base token change invalidates every tenant file |
| B: Injected `:root {}` block from server config | Inline `<style id="tenant-tokens">` rendered before first paint | No rebuild/redeploy per tenant; FOUC must be eliminated | Requires SSR hook; block must be sanitized and scoped |
| C: Custom-property API from client JSON fetch | Client fetches token map, writes properties | SPA route changes without reload | FOUC risk; must not be the first-paint path |

**Rules**
- Apply the tenant delta **before first paint** to eliminate FOUC; treat client-side fetch as the SPA route-change fallback, not the primary path.
- Scope injected tokens so they cannot bleed into adjacent iframes or micro-frontends; sanitize every token value before injection.
- Resolve the tenant from the subdomain first — it survives cookie clearing and anonymous sessions — and validate against an explicit allowlist so a malformed `Host` header cannot probe the token store for arbitrary keys.
- Cache the resolved token map (module-level `Map` for long-lived Node/Worker processes; short-TTL KV read for multi-instance). Never hit the database per request for the same object.

```html
<style id="tenant-tokens">
:root {
  --brand-color-primary: #1a56db;
  --brand-color-surface: #f0f4ff;
  --brand-font-family-display: "Inter", sans-serif;
  --brand-radius-card: 12px;
}
</style>
```

```javascript
// middleware/resolve-tenant.js
export function resolveTenant(req) {
  const host = req.headers.host || req.headers[":authority"] || "";
  const subdomain = host.split(".")[0];          // "acme.app.example.com" -> "acme"
  const knownTenants = ["acme", "globex", "initech"];
  if (knownTenants.includes(subdomain)) return subdomain;
  return req.session?.tenantId ?? "default";     // non-subdomain deployments
}
```

```javascript
// lib/token-store.js — tokens/<tenantId>.json from the Style Dictionary pipeline
const cache = new Map(); // module-level; process/isolate lifetime

export async function getTokenMap(tenantId) {
  if (cache.has(tenantId)) return cache.get(tenantId);
  const raw = await readFile(path.resolve("tokens", `${tenantId}.json`), "utf8");
  const map = JSON.parse(raw); // { "--brand-color-primary": "#0057ff", ... }
  cache.set(tenantId, map);
  return map;
}
```

(src: css-architecture.com/…/per-tenant-runtime-theming; css-architecture.com/…/loading-tenant-themes-at-runtime-with-css-variables)

**Anti-patterns:** one CSS bundle per tenant (build time scales linearly, cache invalidation touches every tenant file on any base token change, CI becomes the deployment bottleneck — works at 2–3 tenants, collapses at 50); one giant bundle containing all tenant overrides; injecting unsanitized or unscoped values; deriving tenant identity from an unvalidated `Host` header.

## Theme Contract: Definition & Versioning

- Treat the set of **required semantic tokens** as an explicitly versioned artifact — the *theme contract* — that every brand/tenant theme must satisfy. (src: css-architecture.com/theme-contract-versioning)
- Define the contract as semantic **keys + expected type** (`color`, `dimension`, `number`, `fontFamily`, `shadow`, `duration`) **+ metadata constraints** (role, WCAG contrast requirement). Never model it as a list of primitive values.
- Treat the contract as a published API: versioned, typed, validated, audited in CI. (src: css-architecture.com/white-label-token-overrides)
- Mark every token `required: true|false`. Required/optional separation is what lets the checker classify misses as blocking (major) vs warning-only (minor).

```json
{
  "contractVersion": "1.0.0",
  "description": "Minimum required semantic tokens for all brand themes.",
  "tokens": [
    { "name": "color.action.primary",   "type": "color",      "required": true },
    { "name": "color.text.primary",     "type": "color",      "required": true },
    { "name": "color.surface.default",  "type": "color",      "required": true },
    { "name": "color.feedback.error",   "type": "color",      "required": true },
    { "name": "spacing.scale.base",     "type": "dimension",  "required": true },
    { "name": "typography.family.body", "type": "fontFamily", "required": true },
    { "name": "border.radius.md",       "type": "dimension",  "required": true },
    { "name": "elevation.shadow.sm",    "type": "shadow",     "required": true },
    { "name": "motion.duration.short",  "type": "duration",   "required": false }
  ]
}
```

(src: css-architecture.com/versioning-theme-contracts-across-brands)

### Brand Theme Files & `buildsAgainst`

- Ship one token file per brand; each **must** declare `buildsAgainst` — the contract version it claims to satisfy. Never omit it.
- On a contract minor bump, brands still declaring the older version trigger a semver comparison in the checker and receive a warning to re-audit against new additions before the next major deadline.

```json
{
  "buildsAgainst": "1.0.0",
  "brand": "brand-alpha",
  "tokens": {
    "color.action.primary":   { "$value": "#0891b2", "$type": "color" },
    "color.text.primary":     { "$value": "#0f172a", "$type": "color" },
    "color.surface.default":  { "$value": "#ffffff", "$type": "color" },
    "spacing.scale.base":     { "$value": "4px",     "$type": "dimension" },
    "typography.family.body": { "$value": "Inter, sans-serif", "$type": "fontFamily" },
    "motion.duration.short":  { "$value": "150ms",   "$type": "duration" }
  }
}
```

(src: css-architecture.com/versioning-theme-contracts-across-brands)

### Semver Rules

| Contract change | Bump | Checker classification |
|---|---|---|
| Add `required: true` token | MAJOR | Blocking miss for every brand lacking it |
| Add `required: false` token | MINOR | Warning-only |
| Remove or rename a required token | MAJOR — alias first, then remove | Blocking |
| Change a token's type or semantic role | MAJOR | Blocking |
| Value-only change inside a brand theme | No contract bump | Pass |

- Never add a required semantic token without a major bump plus an audit of **all** brands. Drift is the canonical failure: an engineer adds `--ds-color-surface-overlay` for a modal backdrop, updates the base theme and the two brands they know about, and a third brand onboarded by another team ships six months later without it. (src: css-architecture.com/theme-contract-versioning)

### Deprecation & Aliasing

- Never delete a contract token outright. Keep the old key alive as an alias to the replacement, annotated with a machine-readable deprecation marker, then remove it in the next major.

```css
/* @contract-deprecated since v2.1.0 — use --ds-color-action-primary */
--ds-color-brand-cta: var(--ds-color-action-primary);
```

(src: css-architecture.com/theme-contract-versioning)

## Contract Enforcement in CI

### Brand Surface Guard

Publish the contract as a versioned artifact listing every token a brand file may declare; treat it as the single source of truth for validation. Fail the build when a brand file declares an undeclared token or names a component class. (src: css-architecture.com/multi-brand-theming-white-label-token-architecture/component-level-theme-overrides)

```js
// scripts/check-brand-surface.mjs — brand files may only touch the declared surface.
import { readFileSync, globSync } from 'node:fs';
const contract = new Set(JSON.parse(readFileSync('contract.v1.json', 'utf8')).tokens);
let failed = 0;
for (const file of globSync('brands/*.css')) {
  const css = readFileSync(file, 'utf8');
  for (const m of css.matchAll(/^\s*(--[\w-]+)\s*:/gm))
    if (!contract.has(m[1])) { console.error(`${file}: "${m[1]}" not in contract`); failed++; }
  for (const m of css.matchAll(/\.ds-[\w-]+/g)) {
    console.error(`${file}: selector "${m[0]}" targets component internals`); failed++;
  }
}
process.exit(failed ? 1 : 0);
```

### Conformance Pipeline

1. Author `contract.vN.json` (surface + W3C types + required flags).
2. Author one theme file per brand with `buildsAgainst`.
3. Write a Node conformance checker that diffs each brand theme against the current contract version.
4. Run the checker as a **CI matrix over all brands** — one job per brand, so the failing brand is named in the check.
5. Classify each diff as major (blocking) or minor (warning) and semver-bump the contract accordingly.
6. Publish the contract with `semantic-release` so consumers pin an explicit version.
7. Test only the brand × tenant combinations that actually occur in production, not the full cross product.

(src: css-architecture.com/versioning-theme-contracts-across-brands; css-architecture.com/multi-brand-theming-white-label-token-architecture/component-level-theme-overrides)

## White-Label Override Surface

- Never hand clients a CSS file to override whatever they want; that destroys accessibility consistency, layout predictability, and support cost. Publish a schema instead. (src: css-architecture.com/white-label-token-overrides)
- Split the token surface explicitly into open (client-overridable) and locked (platform-owned).

| | Open tokens | Locked tokens |
|---|---|---|
| Examples | brand colors, surface tint, logo, typeface | `spacing`, `touchTarget`, `focusWidth`, `typeScaleRatio`, `zIndex` |
| Client edits | Yes, via override file | Never — rejected by schema and by guard |
| Rationale | Brand fidelity | Touch targets ≥ 44×44px (WCAG 2.5.5), focus visibility, contrast, stacking integrity |

### Override Schema

- Set `additionalProperties: false` **at every nesting level** so a client cannot smuggle in tokens outside the open list and a typo fails validation instead of being silently ignored at compile time.
- Constrain color values with `pattern` to block CSS injection through malformed strings.
- Version the schema by `$id` (`…/client-override/v2.json`) and pin `schemaVersion` in the payload's `$meta`.

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "client-tokens",
  "type": "object",
  "additionalProperties": false,
  "properties": {
    "color": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "action-primary": {
          "type": "object",
          "additionalProperties": false,
          "required": ["value", "type"],
          "properties": {
            "value": { "type": "string", "pattern": "^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$" },
            "type":  { "const": "color" }
          }
        }
      }
    }
  }
}
```

(src: css-architecture.com/overriding-base-tokens-for-white-label-clients)

- Store each client's file in version control at `clients/<slug>/client.tokens.json`; PRs against that path trigger the validation job. A portal UI may POST a validated payload to a merge-request API that opens the PR.
- Pre-populate the client template with current values and per-token comments. Omitted tokens are **not** an error — the fallback chain resolves them.

### Validation Pipeline

- Validate before compilation, then re-check locked keys as a second guard. Exit non-zero on either failure; never emit CSS from an unvalidated override.

```javascript
import Ajv from 'ajv/dist/2020.js';
import { readFileSync } from 'node:fs';

const ajv = new Ajv({ allErrors: true });
const validate = ajv.compile(JSON.parse(readFileSync('./schemas/client-override/v2.json', 'utf8')));
const override = JSON.parse(readFileSync(process.argv[2], 'utf8'));

if (!validate(override)) {
  console.error(ajv.errorsText(validate.errors, { separator: '\n' }));
  process.exit(1);
}
// second guard: reject any key present in the locked list
```