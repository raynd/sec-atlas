## Token Layers & Alias Chains

- Maintain three tiers: **primitive** (raw values) → **semantic** (roles, e.g. `--color-action`) → **component** (e.g. `--btn-bg`). Never let a component token point at a primitive directly when a semantic role exists.
- Express references as `{path.to.token}` in the token source; every reference becomes an edge in the reference graph.
- Treat aliasing as the mechanism that lets one value serve many names, and reference resolution as the machinery that turns names back into values. Both must be validated, not assumed.
- Enforce a **depth limit** (start at 4 hops). Deeper chains are unreviewable and slow to resolve.
- Never assume two chains that "should" converge actually do. Divergent chains — one wired through the semantic role, one wired directly to a different primitive during a rush — are the characteristic failure: both are individually well formed, so schema checks and lint rules pass. Only checks on the **resolved graph** catch them.

## Reference Resolution Pipeline

Run these in order, once per build:

1. Parse the token tree and build the reference graph once. Re-resolving repeatedly is more expensive than one graph pass.
2. Detect cycles **before** resolving anything (DFS with a visited set — linear time, reports the participating path).
3. Enforce the depth limit.
4. Resolve every token; collect **all** failures, not the first.
5. Run convergence checks and a resolved-value diff against the previous build.
6. Wire the whole gate into CI **ahead of** the compiler.

## Cycle & Depth Validation

```javascript
// scripts/check-references.mjs — cycle detection + depth limit in one walk
import { readFileSync } from 'node:fs';
const REF = /^\{([^}]+)\}$/, MAX_DEPTH = 4;
const tokens = JSON.parse(readFileSync('dist/token-manifest.json', 'utf8'));

function chain(name, seen = []) {
  if (seen.includes(name)) throw new Error(`Cycle: ${[...seen, name].join(' → ')}`);
  const token = tokens[name];
  if (!token) throw new Error(`Unresolved reference: ${name} (from ${seen.at(-1)})`);
  const m = REF.exec(String(token.$value));
  return m ? chain(m[1], [...seen, name]) : [...seen, name];
}

let failed = 0;
for (const name of Object.keys(tokens)) {
  try {
    const path = chain(name);
    if (path.length - 1 > MAX_DEPTH) {
      console.error(`Depth ${path.length - 1} exceeds ${MAX_DEPTH}: ${path.join(' → ')}`);
      failed++;
```

## Resolver Implementation

- Flatten the DTCG tree into a `Map` keyed by dotted path. `$value` presence distinguishes a token from a group — no schema or config needed.
- Use a `Map`, never a plain object: a token path can collide with inherited properties such as `constructor`.
- Carry the path array through recursion so failure messages print the full loop, not just the token where it was noticed. `path.includes(name)` is O(n) on a list a handful deep; the cost never materialises.

```javascript
// scripts/flatten.mjs
export function flatten(node, path = [], out = new Map()) {
  for (const [key, value] of Object.entries(node)) {
    if (value && typeof value === 'object' && '$value' in value) {
      out.set([...path, key].join('.'), value);
    } else if (value && typeof value === 'object') {
      flatten(value, [...path, key], out);
    }
  }
  return out;
}
```

```javascript
// scripts/resolve.mjs
const REFERENCE = /^\{([^}]+)\}$/;
export class ReferenceError extends Error {
  constructor(message, path) { super(message); this.path = path; }
}
export function resolve(name, tokens, path = []) {
  if (path.includes(name)) {
    throw new ReferenceError(`Circular reference: ${[...path, name].join(' → ')}`, [...path, name]);
  }
  const token = tokens.get(name);
  if (!token) {
    const from = path.at(-1);
    throw new ReferenceError(
      `Unresolved reference "${name}"` + (from ? ` referenced by "${from}"` : ''), path);
  }
  const m = REFERENCE.exec(String(token.$value).trim());
  if (!m) return { value: token.$value, chain: [...path, name] };
  return resolve(m[1], tokens, [...path, name]);
}
```

## Debugging Unresolved References (Style Dictionary)

- Configure the compiler to fail loudly. `brokenReferences: 'throw'` converts the silent failure (emitting the reference as a literal string) into a build error naming the reference and the token that made it.
- Set `verbosity: 'verbose'`. The default summary reports *how many* references broke, not *which* — a count is not actionable.
- Treat warnings as errors.

```javascript
// sd.config.mjs
import StyleDictionary from 'style-dictionary';
const sd = new StyleDictionary({
  source: ['tokens/primitives/*.json', 'tokens/semantic/*.json', 'tokens/brands/*.json'],
  log: {
    warnings: 'error',
    errors: { brokenReferences: 'throw' },
    verbosity: 'verbose',
  },
  platforms: { /* … */ },
});
await sd.buildAllPlatforms();
```

- If a build already ran without strict mode, the artefact carries the evidence: valid CSS custom-property values never contain a bare `{` followed by a letter (that character only appears in selectors and at-rule blocks at line start).

```bash
# A literal brace in compiled CSS is always a failed reference.
grep -n '{[a-z]' dist/variables.css

# Same check as a CI gate.
if grep -q '{[a-z]' dist/variables.css; then
  echo "Unresolved token reference(s) in compiled CSS:" >&2
  grep -n '{[a-z]' dist/variables.css >&2
  exit 1
fi
```

- This grep also catches references broken by a plugin *after* the compiler ran.
- For "where did this token actually come from", print the resolution path for the single token rather than reading the whole tree.
- Detect duplicate definitions explicitly and pin source order; last-write-wins ordering is a silent override, not a resolution.

## Flattening Alias Chains

Flattening replaces every `var()` hop with its literal resolved value: smaller output, cheaper resolution, and — applied indiscriminately — silent destruction of runtime theming. Decide **per platform**, in configuration, so the question is not re-argued per release.

| Platform | `flatten` | Rationale |
|---|---|---|
| web | `partial` | The cascade exists; theme-reachable links must stay `var()` |
| ios / android | `full` | No cascade — preserved references are dropped or emulated badly |
| docs | `none` | The chain *is* the documented artefact |

- Define a link **load-bearing** if any theme or brand block re-points it. Everything else collapses safely.
- Derive the theme-reachable set from the **theme source files**, not the compiled CSS: compiled output misses anything a plugin injects, and a hand-declared set goes stale as themes gain and lose tokens.
- Keep the full chain in the manifest regardless of platform flattening.
- Measure the win before keeping the complexity.

```javascript
// tokens.config.mjs
export const platforms = {
  web:     { flatten: 'partial' }, // keep theme-reachable links as var()
  ios:     { flatten: 'full' },    // no cascade — references are meaningless
  android: { flatten: 'full' },
  docs:    { flatten: 'none' },    // show authors the whole chain
};
```

```javascript
// scripts/theme-reachable.mjs — every custom property declared in a theme/brand block
import { readFileSync } from 'node:fs';
export function themeReachable(themeFiles) {
  const names = new Set();
  for (const file of themeFiles) {
    const css = readFileSync(file, 'utf8');
    for (const m of css.matchAll(/^\s*(--[\w-]+)\s*:/gm)) names.add(m[1]);
  }
  return names;
}
```

- Preserved references are load-bearing downstream: the dark theme re-points `--color-action` only, and every consumer follows automatically. Flattening the web output breaks theming silently.

```css
/* @depends chain: --btn-bg → --color-action → --brand-accent → primitive */
.button { background: var(--btn-bg); }
```

## Anti-Patterns

- **Never** flatten web output indiscriminately; it silently kills runtime theming.
- **Never** rely on schema validation or lint to catch divergent chains — the defect lives in the relationship between two well-formed chains.
- **Never** accept the default `brokenReferences` behaviour of emitting a literal string.
- **Never** act on a broken-reference count; require the named path.
- **Never** resolve before running cycle detection.
- **Never** rebuild the reference graph per check; build it once.
- **Never** key the token lookup on a plain object.
- **Never** hand-declare the theme-reachable set.
- **Never** flatten the manifest copy of the chain.
- **Never** ship a build where source order silently resolves duplicate definitions.