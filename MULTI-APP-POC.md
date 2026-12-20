# SecAtlas multi-app Pages proof of concept

Two independent static Starlight builds can share `https://raynd.github.io/sec-atlas/`. The repository root remains the full application. No existing articles were moved.

**Publishing the POC replaces the full site, not just one directory.** To do so, manually run [Publish GitHub Pages](.github/workflows/pages.yml) with `deploy_poc` checked. Existing article URLs and alerts will be unavailable during the experiment. Run it again with the box unchecked to restore the full site. The next successful scheduled or `main` deployment also restores it. Pull requests build and check both variants without publishing.

```text
pnpm-workspace.yaml, pnpm-lock.yaml
src/, public/, astro.config.mjs    Existing application and Node API
apps/portal/                       Localized landing pages and project-wide 404
apps/cybersecurity/                Localized overview, CIA triad and backup examples
packages/ui/                       AppLink, navigation settings, token styles and favicon
scripts/                           Static composition and validation
dist/pages/                        Generated artifact root (portal)
  cybersecurity/                   Generated domain subtree
```

Each app owns its package, Astro configuration, docs collection and `dist/`. Both use the existing Astro and Starlight versions. The shared `AppLink` keeps the reader's locale and uses separate ports only in development. The portal uses SecAtlas tokens; Cybersecurity has its own green accent and translated **Fundamentals** sidebar.

| App | Base on GitHub Pages | Local development |
| --- | --- | --- |
| Portal | `/sec-atlas/` | <http://localhost:4322/sec-atlas/> |
| Cybersecurity | `/sec-atlas/cybersecurity/` | <http://localhost:4323/sec-atlas/cybersecurity/> |

Both entrypoints forward to `default/` (English); German uses `de/`. For example, `/sec-atlas/cybersecurity/de/fundamentals/cia-triad/` resolves to `dist/pages/cybersecurity/de/fundamentals/cia-triad/index.html` even on refresh.

## Run locally

From the repository root, use Node.js 26, pnpm 11.25.0 and Python 3.9+ (standard library only). Run either app alone or start both for cross-app navigation. Keep ports 4322 and 4323 free.

```sh
pnpm install --frozen-lockfile
pnpm --filter @secatlas/portal dev --background
pnpm --filter @secatlas/cybersecurity dev --background
pnpm --filter @secatlas/portal dev stop
pnpm --filter @secatlas/cybersecurity dev stop

pnpm --filter @secatlas/portal build
pnpm --filter @secatlas/cybersecurity build

pnpm build:poc                 # Frozen install, both builds, composition and validation
pnpm check:poc                 # Recheck an existing dist/pages/
pnpm preview:poc --background  # Both apps at http://localhost:4322/sec-atlas/
pnpm preview:poc stop
```

Use `dev status` or `dev logs` in place of `dev stop` for either app. Stop portal development before previewing. The combined preview, unlike the dev servers, includes the generated search indexes.

## Assembly and validation

`pnpm build:poc` installs from the shared lockfile and runs `pnpm run assemble:poc` (CI already installed dependencies). Astro's `base` controls URLs, **not** the directory layout. After building the portal and then Cybersecurity, [the composer](scripts/compose-pages.py) copies the portal into a clean `dist/pages/` and the domain into `dist/pages/cybersecurity/`. It refuses a prefix collision. Pages supplies `/sec-atlas/`; the uploaded artifact must not contain another `sec-atlas/` wrapper.

Each prefix owns `_astro/`, `pagefind/`, a favicon and a sitemap. The root sitemap index lists both leaf sitemaps. There is one bilingual `404.html`, no SPA fallback and no server bundle. The [artifact check](scripts/check-pages-build.py) verifies both redirects, all eight localized pages, links and anchors, locale selectors, asset isolation, search counts, canonicals and sitemaps. Search is per app, not site-wide. The workflow uploads **one** directory and deploys it once.

## Existing site and migration

The full site's 76 sidebar entries resolve in both languages; the two localized homepages intentionally sit outside the sidebar. Folder names differ from public routes because articles set explicit slugs. Both home heroes still use the working legacy `security-domain/overview/` redirect to `introduction/overview/`. The root Node adapter produces `dist/client/` and `dist/server/`; only `/api/security-alerts` opts out of prerendering. The POC uses Markdown/MDX and does not include that API or the alert panel.

Add a domain only when it needs separate navigation or ownership. Reserve its prefix and dev port, add the build and copy step, and extend the sitemap and route checks. Before a permanent switch, inventory existing URLs and fragments, then migrate one English/German pair at a time. Preserve old URLs using static compatibility pages where needed. Adapt the current Markdoc link transform (it knows only `/sec-atlas/`), review metadata, custom components, Mermaid rendering, sidebar and alert snapshot before moving dependent pages. Check legacy links and search parity against the full build before retiring it.
