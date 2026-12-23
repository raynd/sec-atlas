## General CSS Architecture Notes

### Three-Layer Token Model (non-negotiable)

- Structure every token system as **primitives → semantics → components**: primitives feed semantics, semantics feed components (src: https://www.css-architecture.com/).
- Never let component CSS reference a primitive directly; the semantic layer is the only indirection that makes theming and rebranding possible.
- Never emit color literals, spacing literals, or radii inside component rules — consume `var(--semantic-token)` only.
- Swap values, not selectors: retheme by redefining semantic tokens under a theme scope, never by restyling components.

```css
/* L1 primitives: raw values, no meaning */
:root { --blue-500: oklch(0.62 0.19 255); --space-2: 0.5rem; }

/* L2 semantics: intent, theme-swappable */
:root { --action-bg: var(--blue-500); --gap-md: var(--space-2); }
[data-theme="dark"] { --action-bg: var(--blue-300); }

/* L3 components: consume semantics only */
.button { background: var(--action-bg); padding: var(--gap-md); }
```

### Baseline Requirements

| Requirement | Enforce as | Failure mode if skipped |
|---|---|---|
| Strict token taxonomy | Fixed naming convention + layer prefix per token class | Unbounded ad-hoc variables, no reuse |
| Deterministic cascade evaluation | Single source of truth per token; no duplicate definitions | Theme output depends on file load order |
| Automated validation pipeline | Token lint + Stylelint as a CI gate | Invalid/missing tokens ship to production |
| Zero-FOUC theme delivery | Resolve theme before first paint (edge-side negotiation or blocking inline theme script) | Flash of wrong theme on load |

### Lifecycle

- Treat tokens as a build artifact with a full pipeline: **Figma export → token build → CI validation → semantic release**.
- Never hand-edit generated token files; change the source and re-run the pipeline.
- Version token packages semantically; treat a renamed or removed token as a breaking change.

### Domain Areas

| Area | Governs |
|---|---|
| Dark mode & theming architecture | Theme scoping, switching, transition motion and performance |
| Token fundamentals & naming | Taxonomy, aliasing, reference resolution |
| Automated validation & CI/CD | Stylelint integration, drift detection, visual regression |
| Multi-brand & white-label | Per-brand token sets over one shared semantic layer |
| Component-level overrides | Escape hatches that must not bypass the semantic layer |

### Tooling Levers

- Use `@property` to give tokens a declared syntax and type, enabling interpolation and predictable inheritance during theme transitions.
- Pair colors with **APCA** contrast checks rather than raw ratio thresholds when validating dark-mode pairs.
- Use container-query-aware spacing tokens for components whose density depends on their container, not the viewport.
- Account for variable font metrics when tokens drive type scale and vertical rhythm.

### Anti-Patterns

- Component CSS branching on brand or theme names instead of reading semantic tokens.
- Duplicating a primitive under several semantic names "for now" — alias explicitly and resolve references at build time.
- Toggling theme classes from JS after paint, producing FOUC.
- Shipping tokens without a CI validation gate; drift between design source and CSS goes undetected.
- Per-component dark-mode overrides layered on top of a semantic system — fix the token, not the component.
- Treating token drift as a visual-review problem only; gate it in CI with visual regression.