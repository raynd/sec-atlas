---
name: css-architecture
description: >-
  Design, implement, and review production CSS design systems and theming
  architecture: semantic token taxonomies, alias chains, Houdini @property
  tokens, dark mode with FOUC prevention, forced-colors/high-contrast support,
  multi-brand layering, and token scaling with CI validation. Use when
  creating, renaming, auditing, or extending design tokens, themes, or CSS
  customization APIs.
metadata:
  author: css-arch-scraper
  version: "1.0.0"
  generated: "2026-12-23"
  knowledge_base: "css-architecture.com — 84 pages distilled into 7 references"
  model: "qwen/qwen4-35b-a3b"
---

# CSS Architecture — Skill Framework

This skill turns the scraped css-architecture.com corpus into an operating
framework for production CSS design systems. `references/` is the knowledge
base (distilled engineering rules and code patterns); this file defines the
method for applying it.

## 1. When to Use This Skill

**Use it when the task involves:**
- Designing, renaming, or auditing a design-token system (colors, spacing,
  typography, radii, shadows, motion).
- Building dark mode, theme switching, or multi-brand / white-label theming.
- Preventing FOUC (flash of unstyled or wrong-theme content) in SSR or SPA
  hydration.
- Supporting forced-colors / Windows High Contrast Mode.
- Structuring cascade layers, Shadow DOM token inheritance, or tenant
  overrides.
- Scaling tokens across packages and validating them in CI.

**Do not use it for:** one-off component styling, layout algorithms, or
browser-compatibility questions unrelated to tokens and theming.

## 2. Core Principles (Non-Negotiable)

1. **Three tiers, one direction.** Primitives → semantics → components. A
   component never reads a primitive; a semantic never aliases a component
   token.
2. **Name roles, not values.** `--color-surface-raised`, never
   `--color-white`. Values live only in primitives.
3. **Theming is architecture.** Theme state is resolved once (attribute on a
   root element) and inherited; components never branch on theme names.
4. **The cascade is the contract.** Precedence is owned by `@layer`;
   specificity hacks are bugs.
5. **Accessibility is a token concern.** Contrast pairs, forced-colors
   fallbacks, and reduced motion are defined at the token layer, not patched
   per component.
6. **Every token change is a contract change.** Tokens are public API:
   version them, validate them, migrate them.

## 3. Workflow

### Phase 1 — Classify the task
Map the request onto the routing table (§4). Most tasks touch one or two
topics; load only those references (progressive disclosure, §7).

### Phase 2 — Load knowledge
Read the routed reference(s) before writing code. They contain the rules,
decision criteria, and patterns distilled from the corpus.

### Phase 3 — Design
- Place every new value in the correct tier (primitive / semantic /
  component).
- Define alias chains explicitly; resolve references at the token layer.
- Choose the theming mechanism that matches the runtime (see the dark-mode
  reference for FOUC-safe strategies).

### Phase 4 — Implement
- Follow the code patterns in the references: layer order, attribute
  scoping, `@property` registration, forced-colors blocks.
- Keep the structure: tokens in `:root` / `@layer`, overrides scoped by
  `[data-theme]` / `[data-brand]`, components consuming semantics only.

### Phase 5 — Validate
Run the quality gates (§5). Reject anything that trips an anti-pattern (§6).

## 4. Knowledge-Base Routing

| Task signal | Reference |
|---|---|
| naming tokens, alias chains, reference resolution, @property registration | [semantic-tokens-taxonomy.md](references/semantic-tokens-taxonomy.md) (4 pages) |
| color palettes, contrast pairs, WCAG/APCA compliance | [color-and-contrast-tokens.md](references/color-and-contrast-tokens.md) (4 pages) |
| token fundamentals, naming conventions, @property tokens | [design-tokens.md](references/design-tokens.md) (17 pages) |
| dark mode, theme switching, FOUC prevention, forced-colors / high contrast | [dark-mode-theming.md](references/dark-mode-theming.md) (23 pages) |
| scaling tokens, validation tooling, CI pipelines | [scaling-validation-ci.md](references/scaling-validation-ci.md) (23 pages) |
| multi-brand, white-label, tenant overrides, contract versioning | [multi-brand-architecture.md](references/multi-brand-architecture.md) (12 pages) |
| general architecture questions | [general.md](references/general.md) (1 pages) |

Full provenance for every source page:
[references/source-index.md](references/source-index.md).

## 5. Quality Gates

**Token architecture**
- [ ] Every token sits in exactly one tier; no reverse dependencies.
- [ ] Names encode role and scale, not value or brand.
- [ ] Alias chains resolve unambiguously (no dangling or circular refs).

**Theming & dark mode**
- [ ] Theme resolved at the root; no per-component theme branching.
- [ ] No FOUC: theme state applied before first paint (inline script or SSR).
- [ ] `prefers-color-scheme` respected, with explicit override precedence.

**Accessibility**
- [ ] Text/background pairs meet WCAG 2.2 AA (and APCA where relevant).
- [ ] forced-colors: system color keywords used; no color-only state
      signaling.
- [ ] `prefers-reduced-motion` honored for all transitions.

**Multi-brand & scaling**
- [ ] Brand overrides rebind semantics only — never primitives.
- [ ] Token contract versioned; breaking changes have a migration path.
- [ ] CI validates: lint names, check contrast, detect unused/undefined
      tokens.

## 6. Anti-Patterns (Instant Reject)

- Hardcoded hex/px values inside component CSS.
- Components reading primitive tokens directly.
- `!important` chains to win the cascade instead of `@layer`.
- Theme switching that causes a flash (FOUC) or re-renders the tree.
- Communicating state (error / disabled / focus) by color alone.
- `forced-color-adjust: none` to dodge High Contrast Mode.
- Per-tenant copies of the token system instead of layered overrides.

## 7. Progressive Disclosure Rules

- Load **at most two** reference files per task; the routing table tells you
  which.
- References are dense by design — apply the rules, don't restate them.
- Cite the reference (and its source URLs) when explaining a decision.
- If the corpus lacks guidance for the task, say so; do not invent rules.
