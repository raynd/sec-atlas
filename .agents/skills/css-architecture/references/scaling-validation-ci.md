# Token Scaling, Validation & CI Pipelines

## Architectural Objectives

- Govern token taxonomy, enforce schema compliance, and automate delivery so CSS drift and cross-platform divergence are blocked at commit time, not in QA (src: css-architecture.com/token-scaling-validation-ci-pipelines).
- Treat the pipeline as a deterministic, framework-agnostic checkpoint: scan token repositories at the AST level before any CSS is emitted (src: css-architecture.com/automated-token-audit-scripts).
- Enforce a strict unidirectional flow — **Design → Code**. Never build bidirectional sync; store immutable snapshots in a Git-backed token registry alongside generated artifacts (src: css-architecture.com/design-to-code-sync-workflows).
- Treat token files as typed contracts enforced at commit time, not data reviewed by eye (src: css-architecture.com/validate-tokens-ci).

## Three-Tier Token Taxonomy

Tier separation is non-negotiable for preventing cascade conflicts; the model aligns with ITCSS layering (src: css-architecture.com/token-scaling-validation-ci-pipelines).

| Tier | Encodes | Example | References |
|---|---|---|---|
| Primitive | Foundational palette/scale | `blue-500` | Nothing (raw values) |
| Semantic | UI intent | `color-background-primary` | Primitives only |
| Component | Scoped overrides | `button-primary-bg` | Semantics only |

- Declare tiers as CSS `@layer`s and emit them first in the bundle; scope component tokens via `:host` inside shadow stylesheets (src: css-architecture.com/token-scaling-validation-ci-pipelines).

```css
/* Global token layer declarations — always first in the bundle */
@layer tokens.primitives, tokens.semantic, tokens.component;

@layer tokens.primitives {
  :root { --ds-primitive-color-blue-500: #3b82f6; --ds-primitive-space-4: 1rem; }
}
@layer tokens.semantic {
  :root { --ds-semantic-color-action-primary: var(--ds-primitive-color-blue-500); }
}
@layer tokens.component {
  :host { /* Web Component shadow scope */
    --ds-button-bg: var(--ds-semantic-color-action-primary);
    --ds-button-padding: var(--ds-semantic-space-inset-md);
  }
}
```

## Naming Conventions & Scoping

- Encode **tier → domain → variant → state** left-to-right in every token name; deviation makes automated auditing fragile and breaks design-tool autocomplete (src: css-architecture.com/token-scaling-validation-ci-pipelines).
- Use kebab-case with namespace prefixes mirroring CSS custom-property scoping rules (src: css-architecture.com/token-scaling-validation-ci-pipelines).
- Never leak design-tool terminology into production CSS; route all values through deterministic transformation (src: css-architecture.com/token-scaling-validation-ci-pipelines).

## Token Set Ownership (Multi-Brand)

Make the split **architectural**, not naming-convention-based (src: css-architecture.com/handling-multi-brand-export-conflicts).

| Token class | Location | Rule |
|---|---|---|
| Primitives (`color.raw.*`, `spacing.scale`, `typography.family`) | `core/` | Single source; brands never redefine |
| Semantic aliases identical across all brands | `core/` | Falls through to every brand |
| Semantic tokens a brand diverges on | `brand-x/` | Shallow override file, divergent paths only |

- Keep brand override files shallow: reviewers see divergence at a glance and `git diff tokens/brand-a/` carries no core noise.
- Never edit `core/` to satisfy one brand; that clobbers every other brand.
- Adding brand N means a **new** `$themes.json` entry — never mutate an existing entry, so diffs stay narrow and merge conflicts stay rare.
- Lock merge order in a shared utility so future sets inherit it.

```json
// tokens/core/color.semantic.json
{ "color": { "action": {
  "primary":       { "$value": "{color.raw.blue.600}", "$type": "color" },
  "primary-hover": { "$value": "{color.raw.blue.700}", "$type": "color" }
} } }

// tokens/brand-a/color.semantic.json — only what diverges
{ "color": { "action": {
  "primary":       { "$value": "{color.raw.violet.600}", "$type": "color" },
  "primary-hover": { "$value": "{color.raw.violet.700}", "$type": "color" }
} } }
```

## Merge Order & Collision Audits

- In `$themes.json`, later sets overwrite earlier ones for the same path: place `core` first, brand override last, so brand values always win.
- Enforce ordering in the transform script, not only in the plugin export; exit non-zero on violation (src: css-architecture.com/handling-multi-brand-export-conflicts).
- Run a pre-build collision audit before Style Dictionary executes (src: css-architecture.com/handling-multi-brand-export-conflicts).

```js
// scripts/merge-token-sets.mjs
import fs from 'fs';
const REQUIRED_ORDER = ['primitive', 'semantic', 'brand', 'component'];
const actual = JSON.parse(fs.readFileSync('tokens/$metadata.json', 'utf8')).tokenSetOrder ?? [];
for (const required of REQUIRED_ORDER) {
  if (!actual.includes(required)) continue;
  const idx = actual.indexOf(required);
  const expected = REQUIRED_ORDER.indexOf(required);
  if (idx !== expected) {
    console.error(`[token-merge] Set "${required}" at ${idx}, expected ${expected}`);
    process.exit(1);
  }
}
console.log('[token-merge] Set order valid:', actual.join(' → '));
```

```json
// tokens/$metadata.json — tokenSetOrder drives merge precedence
{ "$metadata": { "tokenSetOrder": ["primitive", "semantic", "brand", "component"] } }
```
(src: css-architecture.com/resolving-figma-tokens-plugin-export-conflicts)

## Token Compiler Selection

Treat compiler choice as an architectural decision: it fixes output formats, theming model, extensibility ceiling, and migration cost for years (src: css-architecture.com/token-compiler-comparison).

### Decide reversibility before evaluating features

- Establish whether candidate compilers emit **identical variable names** from the same source. Two compilers emitting `--color-action-primary` are interchangeable behind a build script — switching is a config change, so the decision is low-stakes and revisitable.
- A compiler emitting `--COLOR_ACTION_PRIMARY` makes every switch a breaking change for all consumers. Budget the full spike for that case; an afternoon for the reversible one (src: css-architecture.com/…/choosing-a-token-compiler-decision-guide).
- Never run a feature comparison before answering the reversibility question — it changes how much the evaluation is worth.

### Score against weighted criteria

Never use an unweighted feature matrix: it makes type generation look as important as platform coverage, which is true for almost no organisation. Write weights down so the decision is defensible later.

```javascript
// scripts/score-compilers.mjs
const WEIGHTS = {
  existingInvestment: 5,  // migration cost for consumers and CI
  platformCoverage:   4,  // does it emit what every consumer needs
  sourceFormat:       3,  // DTCG native, or an adapter to maintain
  typeGeneration:     2,  // nice to have unless consumers are typed
  transformMaturity:  3,  // custom value transforms are common at scale
  maintenance:        3,  // release cadence, issue response, bus factor
};
export const score = (tool) =>
  Object.entries(WEIGHTS).reduce((s, [k, w]) => s + w * (tool[k] ?? 0), 0);
```

### Confirm DTCG support natively

- If design tooling exports W3C DTCG JSON (`$value` / `$type`), require native parsing. Theo and Style Dictionary v3 do not parse it; Cobalt and Style Dictionary v4 do. Picking a tool without DTCG means writing and maintaining a converter layer before compilation (src: css-architecture.com/token-compiler-comparison).

### One source, many outputs

- Keep a single DTCG file at `tokens/tokens.json`; every compiler in the toolchain reads that exact file. Never fork per-platform sources.
- Annotate every token with `$value`, `$type`, and `$description` for the first instance of each concept — descriptions become changelog and docs material.

```json
{
  "color": {
    "action": {
      "primary": { "$value": "#0055ff", "$type": "color", "$description": "Primary interactive color" },
      "hover":   { "$value": "#0040cc", "$type": "color" }
    },
    "neutral": { "background": { "$value": "#f1f5f9", "$type": "color" } }
  },
  "spacing": { "base": { "$value": "16px", "$type": "dimension" } }
}
```
(src: css-architecture.com/token-scaling-validation-ci-pipelines/token-compiler-comparison)

### Style Dictionary v4

- Use the built-in DTCG parser: `useDtcg()` strips `$` prefixes and maps `$value` to the internal value field **before** transforms run.
- Rely on the `css` transform group for determinism: `color/css` passes hex through, `size/px` appends `px` to numerics, `name/kebab` joins path segments with `-` (`color.action.primary` → `--color-action-primary`).
- Register a custom transform **before** `buildAllPlatforms()` when you need `rem` instead of `px`.
- Emit secondary platform artifacts from the same build to prove multi-platform output.

```javascript
// sd.config.js
import StyleDictionary from 'style-dictionary';
import { useDtcg } from 'style-dictionary/utils';

const sd = new StyleDictionary({
  parsers: [useDtcg()],
  source: ['tokens/**/*.json'],
  platforms: {
    css: {
      transformGroup: 'css', buildPath: 'dist/sd/',
      files: [{ destination: 'variables.css', format: 'css/variables',
                options: { outputReferences: true, selector: ':root' } }]
    },
    ios: {
      transformGroup: 'ios-swift', buildPath: 'dist/ios/',
      files: [{ destination: 'StyleTokens.swift', format: 'ios-swift/class.swift',
                className: 'StyleTokens' }]
    },
    android: {
      transformGroup: 'android', buildPath: 'dist/sd/android/',
      files: [{ destination: 'tokens.xml', format: 'android/resources' }]
    }
  }
});
await sd.buildAllPlatforms();
```
(src: css-architecture.com/token-scaling-validation-ci-pipelines/token-compiler-comparison)

### Theo and Cobalt

- Theo (Salesforce) emits `SCREAMING_SNAKE_CASE`; normalize naming at the format layer if consumers expect kebab-case custom properties.
- Cobalt (`cobalt-ui`) generates TypeScript types for the token set — prefer it when typed consumers are the primary target.
- Benchmark all three against the identical `tokens/tokens.json` before committing; the deciding factors are output shape, platform coverage, and CI constraints.

| Criterion | Style Dictionary v4 | Theo | Cobalt |
|---|---|---|---|
| DTCG input | built-in `useDtcg()` parser | same `tokens/tokens.json` | same `tokens/tokens.json` |
| Platform fan-out | `css/variables`, `android/resources`, custom formats | per-format output | per-format output |
| Naming | `name/kebab` → `--color-action-primary` | `SCREAMING_SNAKE_CASE` | configurable |
| Typed consumers | custom transform/format | — | TypeScript types |

### Run the spike against real tokens

Compile the same source with each candidate and diff the emitted variable names — evidence, not opinion.

```bash
node sd.config.mjs  && cp dist/sd/variables.css   spike/sd.css
npx co build        && cp dist/cobalt/tokens.css  spike/cobalt.css
node theo.config.js && cp dist/theo/variables.css spike/theo.css

diff <(grep -o '^\s*--[a-z0-9-]*' spike/sd.css | sort) \
     <(grep -o '^\s*--[a-z0-9-]*' spike/cobalt.css | sort)
```

### Anti-patterns

- **Never** select a compiler from a blog post or feature list without checking multi-brand and multi-platform needs; the failure mode is adding iOS Swift output or a second brand theme six months later and needing a transform chain more expensive than a switch.
- **Never** adopt a flat-format tool (Theo expects a single `global.yml`/`global.json`) for multi-brand work — it has no native multi-set merging, forcing a pre-processor to generate inputs and a post-processor to merge outputs.
- **Never** leave the decision undocumented: record the decision and its expiry date.

## Figma → CSS Pipeline

- Export raw JSON via the Figma REST API; trigger CI jobs from webhooks on Figma file updates (src: css-architecture.com/automating-figma-to-css-variable-sync-pipelines).
- Store the Figma PAT (`file:read` scope) as `FIGMA_TOKEN` in the CI secret manager. Never commit it.
- Normalize Figma styles into a standardized token format **before** transformation; deterministic output depends on it.
- Compile with Style Dictionary into platform-specific CSS custom properties, and gate deployment on strict validation (src: css-architecture.com/automating-figma-to-css-variable-sync-pipelines).
- Trigger sync on design-file commits via `repository_dispatch`; add a scheduled weekday run as a drift backstop (src: css-architecture.com/design-to-code-sync-workflows).
- Filter deprecated tokens out of every output format at build time (src: css-architecture.com/design-to-code-sync-workflows).

### Figma Variable Modes → Theme Selectors

- Declare the mapping in configuration; **never infer a selector from a mode name**. A rename ("Dark" → "Dark mode") then fails loudly with the unmapped mode named, instead of emitting a theme with no selector or an unexpected one (src: css-architecture.com/mapping-figma-variable-modes-to-theme-selectors).
- Emit the collection's default mode to `:root`; emit only the differences for non-default modes.
- Throw on any mode that loses its mapping. Skipping it produces output that compiles and deploys while silently missing a theme designers can see in the file.
- Never synthesize a selector for an undeclared mode combination; extend `MODE_MAP` instead.

```js
// sync/mode-map.mjs
export const MODE_MAP = {
  Colour:  { default: 'Light', modes: { Light: ':root', Dark: '[data-theme="dark"]' } },
  Density: { attribute: 'data-density', default: 'Comfortable',
             modes: { Comfortable: ':root', Compact: '[data-density="compact"]' } },
};

export function emit(collection, modeValues, map) {
  const spec = map[collection];
  return Object.entries(modeValues).map(([mode, tokens]) => {
    const selector = spec.modes[mode];
    if (!selector) throw new Error(`Mode "${mode}" in "${collection}" has no selector mapping`);
    const decls = Object.entries(tokens).map(([n, v]) => `  ${n}: ${v};`).join('\n');
    return `${selector} {\n${decls}\n}`;
  }).join('\n\n');
}
```

## Validation Gate Ladder

| Gate | Catches | Cannot catch |
|---|---|---|
| Schema validation (`validate:schema`) | malformed structure, missing `$value`/`$type` | value regressions |
| Lint / usage rules | dangling references, unused tokens | rendered result |
| Resolved-value diff vs base | any published custom property whose value changed | whether the change was intended |
| Component visual snapshots | unintended pixel change in affected components | drift outside snapshot coverage |

- Run gates in this order; each is cheap and blocks the next.
- Never treat a green schema + lint run as evidence that shipped CSS matches design intent.

## Stylelint Rules for Token Governance

Author PostCSS-based rules to flag raw values and unregistered token references before they reach production; this turns CSS validation from a passive check into an active governance layer at commit time (src: css-architecture.com/…/writing-custom-stylelint-rules-for-token-usage).

- Name rules under the `plugin/` namespace to avoid collisions with core rules.
- Wrap the rule with `stylelint.createPlugin` so it appears in the `plugins` array without an "unknown key" error.
- Validate options via `stylelint.utils.validateOptions` and return early when invalid.
- Use `new Set()` for the token registry: O(1) lookups with thousands of token names. Never use a linear array scan.
- Reset `lastIndex` on a global regex per declaration, or matches will skip.
- Match token patterns with strict boundaries (`var(--ds-[namespace]-[token-name])`) or JSON-schema lookups against the manifest.

## CI Pipeline Integration

- Sequence every job as: collision audit → merge-order enforcement → schema validation → lint/usage rules → compile → resolved-value diff → visual snapshots. Any non-zero exit halts the run.
- Enforce merge order and mode mappings in scripts that `process.exit(1)` on violation, not in plugin configuration alone (src: css-architecture.com/handling-multi-brand-export-conflicts).
- Keep credentials (`FIGMA_TOKEN`) in the CI secret manager only; never in repo config or build scripts (src: css-architecture.com/automating-figma-to-css-variable-sync-pipelines).
- Fire sync on `repository_dispatch` from design-file commits and on a scheduled weekday run as a drift backstop (src: css-architecture.com/design-to-code-sync-workflows).
- Commit generated artifacts alongside immutable source snapshots so diffs are reviewable and rollbacks are single-revert operations (src: css-architecture.com/design-to-code-sync-workflows).