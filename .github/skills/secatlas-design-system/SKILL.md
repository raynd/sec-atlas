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
5. Use native CSS, named cascade layers, and `@scope` for progressive enhancement.
   Do not rely on `@scope` for essential presentation in browsers without support.
6. Preserve both themes, responsive behavior, semantic markup, focus visibility, readable
   contrast, reduced motion, and existing navigation and locale behavior.
7. Build and verify the affected components in light and dark modes.
