---
name: secatlas-design-system
description: Create or update SecAtlas frontend components and token-driven light and dark styling.
---

# SecAtlas design system

1. Read `packages/ui/styles/tokens.css`, the affected component, and the relevant Starlight styles.
2. Consult modern-web-guidance for the relevant UI pattern before implementing it.
3. Compose existing Astro or Starlight components before creating new ones. Keep markup,
   behavior, and component-specific styling cohesive; avoid unrelated global selectors.
4. Define reusable primitives and semantic theme values in the token file. Alias them with
   component-local custom properties; never hard-code visual values in component rules.
5. Give every card a full background from the card-surface tiers — `--sa-card-surface-strong`
   (featured), `--sa-card-surface` (standard), `--sa-card-surface-quiet` (secondary). Never
   ship a border-only or tint-only card outline.
6. Space with the rhythm roles — `--sa-gutter`, `--sa-section-space`, `--sa-chapter-gap`,
   `--sa-card-pad`, `--sa-panel-pad`, `--sa-grid-gap` — never raw `--sa-space-*` values or
   literal lengths, so the guaranteed white-space floor holds at every viewport.
7. Use native CSS, named cascade layers, and `@scope` for progressive enhancement.
   Do not rely on `@scope` for essential presentation in browsers without support.
8. Preserve both themes, responsive behavior, semantic markup, focus visibility, readable
   contrast, reduced motion, and existing navigation and locale behavior.
9. Build and verify the affected components in light and dark modes.
