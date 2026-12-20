# SecAtlas project guidance

- Use pnpm and Astro Starlight. Keep localized pages aligned by slug and update
  the owning application's `apps/<id>/sidebar.mjs` when adding a sidebar page.
- Preserve existing routes, sidebar structure, search, Markdoc components, Mermaid diagrams,
  and all supported locales. Consult the relevant [Astro guides](https://docs.astro.build/) for
  routing, components, content collections, styling, and internationalization.
- When starting a development server, use `astro dev --background`; manage it with
  `astro dev status`, `astro dev logs`, and `astro dev stop`.
- Treat security content as educational, not a substitute for organizational policy.
  Cite authoritative sources; avoid unsupported claims and clearly label examples.
- Do not send project data, credentials, or internal content to external services.
  Ask before automatically checking external URLs, crawling websites, installing or running
  security tools, or running scans.
- Use native CSS, not Tailwind or Sass. Build on `packages/ui/styles/tokens.css`: primitives feed
  semantic brand tokens and component-local custom properties. Keep light and dark themes.
- Keep each component's styles in its own file or Astro component. Use cascade layers
  and `@scope` as progressive enhancement; essential styles must work without `@scope`.
- Preserve semantic HTML, keyboard access, visible focus, contrast, responsive layouts,
  reduced-motion preferences, and the existing Starlight theme selector.
- Project-specific skills live in `.github/skills/`; installed upstream skills live in
  `.agents/skills/`. Review third-party skills before use and do not silently overwrite them.
- Verify changes with the smallest relevant checks and `pnpm build` for site changes.
