# SecAtlas architecture and migration

The [application registry](../packages/ui/navigation.mjs) is the source of truth for URL prefixes,
local ports, labels, locales, visibility and composition destinations. The public origin is
`https://raynd.github.io`. Append `default/` (English) or `de/` (German) to each prefix. The bare
entry point of each app redirects to English. All article URLs end in `/`.

| App ID | Pages prefix | Dev port | Ownership | Original pages (EN + DE) |
| --- | --- | ---: | --- | ---: |
| `portal` | `/sec-atlas/` | 4322 | Homepage, security overview, domains, foundations, learning, labs, reference and alerts | 70 |
| `cybersecurity` | `/sec-atlas/cybersecurity/` | 4323 | Fundamentals, threats, frontend, backend, networks, cloud, endpoints, development and operations | 72 |
| `governance` | `/sec-atlas/governance/` | 4324 | Governance overview | 2 |
| `physical-security` | `/sec-atlas/physical-security/` | 4325 | Physical protection overview | 2 |
| `personnel-security` | `/sec-atlas/personnel-security/` | 4326 | Personnel security overview | 2 |
| `ot-iot-supply-chain` | `/sec-atlas/ot-iot-supply-chain/` | 4327 | OT, IoT, suppliers and connected devices | 4 |
| `strategic-security` | `/sec-atlas/strategic-security/` | 4328 | Hybrid threats and resilience | 2 |

```text
apps/<id>/
  package.json, astro.config.mjs, markdoc.config.mjs, sidebar.mjs
  src/content.config.ts, src/content/docs/{default,de}/
  dist/                         independent build
packages/
  ui/                           navigation, tokens, themes, components, scripts, logo and favicon
  config/                       shared Astro/Starlight factory and sidebar helpers
  content-tools/                collections, translations, review schema, Markdoc, link and inventory checks
docs/migration.json             pre-split source and route inventory
scripts/                        workspace runner, composition, alerts and validation
tests/                          source, component and service regressions
dist/pages/                     sole GitHub Pages upload directory
```

## Design system boundaries

The original per-app styles overrode only three accent properties. Two apps shared purple, while
hover, focus and button foregrounds still came from the portal. The registry now selects a named
palette, icon and localized navigation data. The shared factory emits the active palette on `:root`;
cards can select a different palette without changing status, severity or the reader's theme.
Raw values live in `packages/ui/styles/`, not application CSS. The bilingual **Design system**
page under Portal → References is the component and token reference.

Only localized app roots use the full-width `ContentPanel` and `Hero` overrides. Set `template: splash`
and `hero: {}` on both domain indexes. `Blueprint` renders the registry motif as decorative inline
SVG, separate from the heading. `MarkdownContent` inserts the Portal directory before the original
checksum-protected alert panel and legacy anchors. `DomainLanding` keeps each domain index's Markdoc
in its foundations section. Article panels still use Starlight's 46rem reading measure and sidebars.

Landing surfaces extend to the viewport edges. `--sa-gutter` keeps text and drawings on a
spread up to 96rem wide. The masthead and learning area split 3:2 (`--sa-spread`) from 50rem.
From 64rem, `--sa-index` reserves a quarter of the space for ruled section headings. Topic one
holds the question; one or two shorter links follow. Related links use the destination palette.

The Portal reads in registry order. At 64rem the first domain spans two rows beside two
horizontal summaries. The remaining domains share an open, ruled row. At 40–64rem the first
entry and any unpaired last entry run across both columns. Below 40rem each stands alone.
The directory sets `--app-columns` and `--app-padding` on the cards; the same `AppCard` works
in an article without directory placement rules. Keep overview, topic and source links separate.

Use `--sa-section-space` between landing sections, `--sa-chapter-gap` between concepts,
`--sa-panel-pad` inside supporting material and `--sa-card-pad` for lead entries. `--sa-rule`
marks a section; `--sa-hairline` separates records. A named `reading` container lets message
labels and related links sit beside their text when the column itself reaches 36rem. Otherwise
they stack, including when container queries are unavailable. Keep `--sa-status-*` independent
of the domain. Pair `--sa-brand-wash` with `--sa-brand-strong`, and `--sa-brand-solid` or
`--sa-brand-deep` with `--sa-on-solid`. The first cascade layer, `geometry`,
enforces `--sa-radius-default: 0` even for third-party controls and pseudo-elements. Don't set
component radii. Check keyboard focus against the actual surface in both themes.

Starlight owns the fixed page frame, mobile sidebar, search dialog, theme and language selectors,
skip link and pagination. Shared overrides compose these controls rather than cloning their scripts.
The permanent domain return link lives outside the collapsible sidebar. Header height, sidebar
offset and anchor scroll padding must agree at Starlight's 50rem navigation breakpoint.

Each app imports the shared factory and supplies its own ID and curated sidebar. The factory
registers Mermaid in strict mode before Starlight, the custom sidebar and Markdown renderer,
heading levels 2–3, Markdoc and the platform theme. Shared UI includes the original review
status, diagram viewer, disclosure state, severity, related concepts and knowledge checks.
Sidebar state is scoped by app base and language. A domain build does not load another app's articles.

### Typography

Use `font: var(--sa-type-…)` and `letter-spacing: var(--sa-track-…)` in the component layer.
The shorthand sets family, style, width, weight, size and line height. Tracking is separate because
CSS `font` cannot set it. Body text and controls inherit `text` (normal). The shared scale in
`packages/ui/styles/tokens.css` also feeds Starlight, Pagefind and Expressive Code. Use the following
roles rather than adding per-app sizes. Ranges are fluid `clamp()` values in rem; other rem sizes
follow the reader's text settings. Only inline code scales relative to its surrounding text.

| `--sa-type-` suffix | Size (rem unless noted) | Weight / leading | `--sa-track-` suffix |
| --- | --- | --- | --- |
| `display-xl`, `display-l`, `display-m` | 2.25–5.5, 1.75–3.125, 1.4375–2.25 | 600 / 1.04, 1.12, 1.18 | display, heading, heading |
| `h1`, `h2`, `h3` | 2–3, 1.625–2.125, 1.3125–1.625 | 600 / 1.12, 600 / 1.2, 500 / 1.25 | heading, heading, subhead |
| `h4`, `h5`, `h6` | 1.1875, 1.0625, 1 | 600 / 1.3, 600 / 1.35, 500 / 1.4 | subhead, subhead, text |
| `lead`, `intro` | 1.125–1.5, 1.125–1.25 | 400 / 1.45, 1.55 | text |
| `body-lg`, `body`, `body-sm` | 1.0625, 1, 0.9375 | 400 / 1.65, 1.65, 1.5 | text |
| `caption`, `breadcrumb`, `fine`, `tooltip` | 0.875, 0.875, 0.8125, 0.8125 | 400 / 1.5 | text |
| `nav`, `tab`, `form-label` | 0.9375, 0.9375, 0.875 | 500 / 1.4 | text |
| `button`, `input` | 1 | 600 / 1.4, 400 / 1.5 | text |
| `badge`, `technical-label`, `metadata` | 0.875 | 600 / 1.5, 600 / 1.4, 500 / 1.5 | meta, label, meta |
| `code-inline`, `code-accent` | 0.9em | 400 / 1.4, italic 500 / 1.4 | code |
| `code-block`, `terminal`, `code-small`, `identifier` | 0.90625, 0.90625, 0.8125, 0.875 | 400 / 1.6, 400 / 1.6, 400 / 1.5, 500 / 1.5 | code |
| `index` (topic numbers and counts) | 0.875 | 500 / 1.25 | meta |

Use upright IBM Plex Sans except for actual emphasis and citations. Its Latin WOFF2 covers
`wght` 100–700 and `wdth` 75–100. `semi-condensed` selects 87.5% for compact labels without
another file. The separate italic has `wght` 100–700, not a width axis. Reserve 700 for strong
emphasis. Keep body paragraphs and lists within 62ch inside the 46rem panel. Let tables, diagrams
and code use the panel width. Landing grids remain independent of the article measure.

Use monospace for code, commands, paths and identifiers. In Markdoc, use backticks for exact
strings and wrap a code span in single asterisks for an emphasized placeholder. Do not rely on
italics alone for meaning: the Fira Code fallback (`wght` 300–700) has only an upright face.
Synthesis is off. Literal identifiers and inline code disable ligatures; code blocks retain
the font's normal programming features. Expressive Code soft-wraps examples without changing
the copied source. Use a `text` fence for column-aligned output that must not wrap. Use tabular
numerals for dates and comparisons.

The shared `Head.astro` preloads only upright Plex. Astro generates local hashed WOFF2 URLs,
`swap` faces and metric-adjusted fallbacks from Fontsource in each app. Plex italic and Fira
download only when used. Each build includes both OFL notices. There are no CDN requests;
the isolated app prefixes mean the first visit to another app has a separate font cache key.

#### Optional licensed MonoLisa (Mona Lisa Variable)

The inspected MonoLisa Variable 2.008 desktop and WOFF2 files have separate upright and italic
designs. All expose only `wght` (100–1000, default 400); none has a width or optical-size axis.
The webfonts cover English and German. The two desktop faces support `calt` and `liga` but
have different stylistic sets, so the system keeps the vendor defaults.

For desktop-only licensing, install the regular and italic faces through the operating system.
The default CSS tries installed families before Fira Code; no licensed files enter the build.
For **licensed web embedding only**, copy the original files from the vendor's `woff2/` folder
into `packages/ui/fonts/monolisa/`, which is excluded from Git and Docker. Never put the files
under `public/`.

| Vendor file | Local name |
| --- | --- |
| `MonoLisaVariableNormal.woff2` | `normal.woff2` |
| `MonoLisaVariableItalic.woff2` | `italic.woff2` |

Run `SECATLAS_MONOLISA=true pnpm dev portal` or `SECATLAS_MONOLISA=true pnpm build:app portal`
from the workspace root. Restart after changing files. The shared config reads each face's family,
style and `wght` bounds, requires coverage of 400–500, and uses the actual range. It does not set
unverified optical or stylistic axes. Missing or incompatible files fail an opted-in build.
Check the rendered fonts for upright code and the italic placeholder on the design system page.
**Opting in copies the fonts into the served output**, even for static hosting. Keep the flag off
for public builds unless the license explicitly covers that domain and distribution method.

### Extending the catalogue

Use a new tag only for a new meaning. `packages/ui/patterns.mjs` pairs the public name with a
Starlight icon, two labels and a status role. `packages/content-tools/markdoc.mjs` passes the tag
name to `SemanticCard.astro`; authors cannot override its tone. Reserve dedicated renderers for a
different structure (comparison, evidence, resource link or metadata list). Use at most one
hyphen in a tag: the installed Markdoc integration replaces only the first in its generated import.

| Family | Public Markdoc API |
| --- | --- |
| InfoBox, TipBox, WarningBox, DangerBox, SuccessBox, NoteBox | `info-box`, `tip-box`, `warning-box`, `danger-box`, `success-box`, `note-box`; original Starlight `aside` remains supported |
| KeyTakeaway, DefinitionCard, TerminologyCard, BestPracticeCard | `key-takeaway`, `definition-card`, `terminology-card`, `best-practice` |
| DoAndDont, ChecklistCard, ExampleCard, FurtherReadingCard | `do-dont`, `checklist-card`, `example-card`, `further-reading` |
| SecurityAlert, VulnerabilityCard, SeverityIndicator, RiskSummary, MitigationCard | `security-alert`, `vulnerability-card`, existing `severity`, `risk-summary`, `mitigation-card` |
| IncidentReferenceCard and timeline | `incident-reference`, `evidence` with optional date and required confidence for assessments |
| AppCard, QuickLinkCard, RelatedContentCard, ExternalResourceCard | `app-card`, Starlight `linkcard`, existing `related-concepts`, `external-resource` |

Keep an editorial `security-alert` separate from the live/snapshot `security-alerts` integration.
Incident examples are presentation patterns only: no archive routes, news collection or ingestion.
Add a rendered example in both references. Test the actual built output, not just the tag schema.

## Migration audit

Baseline: `c68349224046ece1373b4d067197bde40aa9648c`. The [frozen inventory](migration.json) records the
old source relative to `src/content/docs/<locale>/`, URL, counterpart, owner, frontmatter, sidebar
position, internal links, rendered IDs, images, diagram count, custom tags and SHA-256 for each original.
The old sidebar contained 76 destinations per language; only the two splash pages were intentionally
outside it. No missing translations, orphaned articles, duplicate routes or unresolved internal links
were found. None of the original pages had a recorded human review. Explicit slugs often differed
from source paths; those slugs, including historical names such as `cybersecurity-domain/non-technical/overview`,
remain authoritative.

All 154 original sources (77 pairs) moved byte-for-byte. `pnpm check:migration` verifies those hashes
at migration time; it is not a permanent ban on editing articles. Do not regenerate the historical
inventory for routine edits. Twelve localized domain landing pages and the two design system
references bring the total to 168.
The temporary demonstration landings and CIA examples were replaced by the real material.
The temporary `fundamentals/backups/` URL in each Cybersecurity locale now leads to the CIA article,
not a separate backup lesson. The example-only heading IDs are not part of the original knowledge base.

The 70 portal routes are unchanged. For each of the 84 moved domain URLs, the composer creates
a static page at the original path that links directly to the canonical destination. For example,
`/sec-atlas/de/frontend/xss/` leads to `/sec-atlas/cybersecurity/de/frontend/xss/`.
The script preserves query strings and fragments; a no-script refresh and ordinary link provide a
fallback without guaranteed fragment forwarding. The older `security-domain/overview/` and
`domains/overview/` aliases in both languages remain in the portal, including the original heading mappings.
Compatibility pages are not search results or sitemap entries. They are HTML redirects, not HTTP 3xx responses.

## Adding an article

1. Choose the owner in the table. Create matching `.mdoc` paths in both `apps/<id>/src/content/docs/default/`
   and `de/`. Use a localized title and description. If specifying `slug`, include the locale, e.g.
   `default/frontend/xss` and `de/frontend/xss`. Keep actual review records per language; omit `review`
   if none exists. Do not fabricate translations or reviews.
2. Add the locale-free slug to `apps/<id>/sidebar.mjs` in editorial order. Translate group labels.
   The localized `index.mdoc` files are entry points, not sidebar topics.
3. For new cross-app Markdoc links, use `/<id>/<locale>/<slug>/`, e.g.
   `/cybersecurity/de/frontend/xss/` or `/portal/default/reference/glossary/`. Do not embed ports or
   `/sec-atlas/`. Old `/<locale>/<slug>/` links are resolved using the inventory. Relative links
   resolve against the **public route**, not the folder holding the source. Use `AppLink` or `appUrl`
   for Astro UI. Navigation is by ordinary links; both the language and the target app's dev port matter.
4. Run `pnpm test:app <id>`, `pnpm build:app <id>` and `pnpm validate`. For a move, record the
   previous URL and fragments first, provide a direct compatibility target, and verify it before retiring
   the former route. Use the registry's `aliases` for same-app slug changes outside the frozen inventory.

## Adding a domain

Register a unique kebab-case ID, free port, English and German names, visibility, palette, icon,
motif, localized summary, two or three topics, a question for the first topic, verified resources
and related domain IDs in
`packages/ui/navigation.mjs`. Follow the structure of `apps/governance` for the `@secatlas/<id>`
workspace package, matching `siteConfig()` ID, collection, Markdoc re-export and curated sidebar.
Use shared semantic tokens and check both themes. Add real localized
entry points and topic pages; avoid copying other apps' content. Run `pnpm install` to update the
workspace lockfile and verify it with `pnpm install --frozen-lockfile`. The portal cards, dev runner,
composer and validator discover the registration automatically. No extra Pages workflow is needed.

## Build and deployment

After a frozen install, `pnpm build:all` runs the same per-package builds as `pnpm build:app <id>`.
`pnpm compose` stages those outputs in a fresh directory, rejects missing builds, occupied prefixes,
symlinks, accidental server bundles and nested sitemap indexes, then replaces `dist/pages/`.
Astro `base` affects URLs, **not** filesystem placement. The portal mounts at the artifact root; each
domain mounts at `<id>/`. Never add a `sec-atlas/` wrapper. Every mount has its own `_astro/`,
`pagefind/`, favicon and leaf sitemap. The root index lists all leaf sitemaps directly.
The root bilingual `404.html` serves missing paths across the project.

`pnpm build` builds, composes and verifies the offline artifact. `pnpm check:pages` also requires a valid
`dist/pages/security-alerts.json`; pass `--allow-missing-snapshot` only for an unavailable feed.
The checker compares app identities, landing motifs, header return links, directory cards,
related links and their destination palettes, topics and resources,
rendered catalogue examples, anchors, locale selectors, canonicals, alternates, assets, Markdoc,
Mermaid, review state and sitemaps against the source manifest. It starts a temporary loopback preview,
requests all article URLs directly, checks 404 responses and runs real Pagefind searches against every
locale index. Search is application-local. `pnpm preview --background` serves the composed build on
port 4321; use `pnpm preview status`, `pnpm preview logs` and `pnpm preview stop`.

Only the portal owns the alert panel and feed. In development and optional Node hosting,
`/api/security-alerts` under the portal base is the only live endpoint. It caches for one hour,
backs off after failures and can serve stale data for up to 24 hours. `pnpm build:node` builds
at `/` for self-hosting, composing the static mounts into `dist/client/` alongside `dist/server/`.
Run `pnpm check:node` to exercise the compiled API with a synthetic upstream. Node and Pages builds
reuse the apps' local `dist/` directories, so run `pnpm build` again before publishing Pages.

On pushes to `main`, manual runs and the hourly schedule, [Pages CI](../.github/workflows/pages.yml)
installs the frozen workspace, lints, tests, builds and composes. It restores `.cache/kev`, runs
`node scripts/generate-alert-snapshot.mjs` (contacts CISA), validates the artifact and saves valid
data to the cache. On refresh failure a validated previous snapshot is marked stale; without valid data
CI warns and the panel shows its localized fallback. One upload and one deployment serve every app.
[PR CI](../.github/workflows/pull-request.yml) also checks the Node build and uses a synthetic snapshot
for strict Pages validation, never for publication. No live API or server bundle is uploaded.
