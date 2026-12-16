# SecAtlas

**An independent, bilingual cybersecurity learning and reference platform.**

> **AI-assisted content:** SecAtlas was created with AI assistance. Its content may be
> inaccurate, outdated, or unverified and has not been comprehensively fact-checked.
> Check primary sources and your organization's policies before acting on its guidance.

SecAtlas helps you quickly understand common security risks, recognize how vulnerabilities
arise in code, and find authoritative sources for deeper investigation. It combines a
curated learning library with a heads-up feed for recently cataloged, known-exploited
vulnerabilities.

Built with [Astro](https://astro.build/), [Starlight](https://starlight.astro.build/),
[Markdoc](https://markdoc.dev/), and [Mermaid](https://mermaid.js.org/).

## What you'll find

| Area | Highlights |
| --- | --- |
| **Security fundamentals** | CIA triad, security principles, threat actors, hacker hats and motivations, and threat modeling |
| **Common risks** | OWASP Top 10:2025, OWASP API Security Top 10:2023, OWASP LLM Top 10:2025, and the 2025 CWE Top 25 |
| **Application security** | XSS, CSRF, CORS, CSP, injection, authentication, authorization, SSRF, secrets, and supply-chain risks |
| **Network and operations** | Network attacks and defenses, secure development, vulnerability management, logging, and monitoring |
| **Practical examples** | Small local exercises for frontend, backend, and network security, plus a prototype-pollution guide |
| **Quick reference** | A learning path, cheat sheet, glossary, and links to CVE, NVD, OSV, CISA KEV, and other sources |
| **Security heads-up** | The five most recently added entries in CISA's Known Exploited Vulnerabilities catalog |

The site includes **English and German** content, full-text search, Mermaid diagrams, and
light and dark themes. Use the enlarge control below a diagram or content image to open
it in a scrollable viewer; press Escape or use Close to return. Examples and explanations
are learning material, not a substitute for professional advice or your organization's policies.

## Get started

### Docker

Prerequisites: Docker with Compose, Node.js, and pnpm (to run the launcher). Start Docker
Desktop or your Docker daemon, then run:

```sh
pnpm docker:start
```

The launcher builds the image, starts the app and API in one container, waits for the
homepage health check, and opens <http://127.0.0.1:4321/>. The first build downloads the
Node image and project dependencies.

```sh
pnpm docker:start --no-open            # start without opening a browser
SECATLAS_PORT=8080 pnpm docker:start   # choose a different host port
pnpm docker:stop                      # stop the container
```

The container binds to localhost by default. Opening the homepage causes the server to
request the public CISA KEV feed over HTTPS.

### Local development

Use **Node.js 24** and the pnpm version pinned in `package.json`:

```sh
git clone git@github.com:raynd/sec-atlas.git
cd sec-atlas
pnpm install --frozen-lockfile
pnpm dev
```

Open <http://localhost:4321/>. For a production build and the Node server:

```sh
pnpm build
pnpm start
```

Set `HOST` and `PORT` as needed. `pnpm preview` previews a production build locally.

### GitHub Pages

The GitHub Pages workflow publishes `main` and refreshes the site hourly when scheduled
Actions run. Its public URL is `https://raynd.github.io/sec-atlas/`. Enable GitHub Pages
with **GitHub Actions** as the source in repository settings. The Pages build uses a
separate base path and canonical URL; local and Node deployments are unchanged.

Pages cannot run the Node API. The workflow builds a timestamped CISA KEV snapshot after
the site build, using the same validation as the Node API. A main-branch Actions cache
retains the last validated snapshot; if refresh fails, it is revalidated and visibly
marked stale. If no valid cached snapshot exists, documentation still deploys and the
alert panel reports that alerts are unavailable. Caches can expire or be evicted.
The panel also warns when a snapshot is at least 24 hours old; schedules may be delayed
or disabled. Check the CISA catalog directly when current information matters.

Pull requests run tests and both Node and Pages builds, including locale and internal-link
checks. They do not deploy, refresh the CISA feed, or restore the production snapshot cache.
The source integrity test and Pages validator retain the removed organization's identifier
only as a forbidden pattern; neither check is published as site content.

## How the alert feed works

The OWASP pages and homepage snapshot are **curated Markdoc content**, not a live OWASP
API. Separately, `/api/security-alerts` fetches the public CISA KEV JSON catalog on the
server. It returns the five most recently **added** entries; this is not a severity ranking
and does not establish whether your systems are affected.

The server caches results in memory for one hour per process. If a refresh fails, it can
return a visibly marked stale snapshot for up to 24 hours, retrying after five minutes.
Without a usable snapshot, the endpoint responds with HTTP 503. The homepage shows the
catalog timestamp and last successful fetch in the viewer's local time zone, and links
directly to CISA if alerts cannot be loaded. Its alert panel requires JavaScript; the
source entries are in English.

The live endpoint requires the Node adapter and outbound HTTPS access. Static hosting alone
cannot serve it; GitHub Pages uses the build-time snapshot described above. `public/_headers`
is intended for compatible static hosts; GitHub Pages ignores it, and the standalone
Node server does **not** apply that file. Configure equivalent headers at your reverse
proxy or hosting layer.

## Project layout

```text
src/
├── components/markdoc/  Markdoc components, including the alert panel
├── content/docs/        English pages; German counterparts under de/
├── content/i18n/        Custom UI strings, keyed by language
├── lib/                 Server-side alert fetching and caching
├── pages/api/           Node-backed API endpoint
├── scripts/             Browser-side alert rendering
└── styles/              Design tokens and component styles
astro.config.mjs         Starlight, locales, sidebar, and Node adapter
markdoc.config.mjs       Markdoc components and tags
compose.yaml             Local Docker service and health check
scripts/                 Docker launcher
tests/                   Alert service and launcher tests
.github/                 Copilot instructions and project-specific skills
.zed/                    Zed settings and tasks
```

The UI uses native, token-driven CSS with light/dark themes, cascade layers, and progressive
enhancement with `@scope`. It does not use Tailwind or Sass. Zed users can install the
Astro extension; the project maps `.mdoc` files to Markdown highlighting and provides Zed
tasks for development and builds.

## Accessibility

SecAtlas uses keyboard-operable navigation and a native dialog for enlarged graphics, but
has not undergone a complete accessibility audit. WCAG or European Accessibility Act
conformance is not claimed. In particular, Mermaid diagrams need review for equivalent
text descriptions; enlarging a diagram is not a text alternative.

Contributors can use the bundled
[accessibility-engineering skill](.agents/skills/accessibility-engineering/SKILL.md) as a
review guide. Follow project instructions before installing tools or running scans. An
automated check alone cannot establish conformance: review keyboard and screen-reader
access, contrast in both themes, zoom and reflow, and content alternatives. Whether the
European Accessibility Act applies depends on the service and relevant national law.

## Contributing

**Contributors are welcome!** Corrections, translations, accessibility improvements,
documentation, and code contributions are all valuable.

1. Open an issue to discuss substantial changes, or choose an existing issue.
2. Create a short-lived branch from the latest `main`, for example `docs/improve-xss`.
3. Make a focused change. For content, use authoritative sources and avoid unsupported
   claims. Keep English and German pages aligned by slug where applicable.
4. Run `pnpm test` and `pnpm build`. Test relevant behavior locally before submitting.
5. Open a pull request against `main` describing the change, relevant sources, and how
   you verified it. Respond to review feedback and merge when ready.

This project recommends **trunk-based development**: `main` stays releasable, while small
branches are reviewed and integrated frequently. Branch protection and automated checks
can reinforce this workflow when configured on GitHub.

### Adding content

Create `src/content/docs/<section>/<slug>.mdoc` and its German counterpart under
`src/content/docs/de/<section>/<slug>.mdoc`. Add the slug to the curated sidebar in
`astro.config.mjs`; `sidebar.label` supplies the localized label. Use the existing
Markdoc components and cite primary sources such as OWASP, MITRE, NIST, FIRST, CISA,
ENISA, BSI, MDN, and the relevant RFCs.

Markdoc parses `{% … %}` inside code fences too; use `{% process=false %}` in a fence's
info string for literal Jinja or Liquid examples. Never publish credentials, private
company content, or other sensitive material in an issue, pull request, or repository.

Use `related-concepts` for purposeful, categorized Markdown links; the regular link
transform preserves the Pages base path. Use `knowledge-answer` for a native disclosure
choice with an explanation in its body. Write the question and learning summary as
ordinary content, provide both locales, and explain correct and incorrect choices.
The checks work without JavaScript and do not store answers or calculate a score.

### Content freshness

The human-review badge is the only recorded verification date and must not be added for
AI-assisted drafting or automated checks. Pages without it require human review. Review
version-sensitive OWASP, MITRE ATT&CK, CWE, CVSS and regulatory references against their
primary sources when editing and periodically thereafter; link the relevant edition in
the article. An automated source-link check checks syntax and host only, not whether a
source is current, reachable, or supports a claim. Use issues to track outstanding
reviews rather than inventing verification dates.

### Recording a human review

Pages show “No human review recorded” until a human has reviewed the entire page's
written security guidance against appropriate primary sources. Record the review in
that page's frontmatter, using the reviewer's name or agreed public identifier and
the actual review date:

```yaml
review:
  reviewer: "Reviewer name"
  date: "2026-01-15"
```

Only add this after a real human review. Review English and German pages separately;
reviewing one does not verify its translation. Remove the `review` field when editing
the page's content, unless a human reviews the updated page and records the new date.
The date describes a past review, not a guarantee of current correctness. Live alerts,
linked websites, and later changes to shared components are not covered by the badge.
Continue to verify guidance against current sources and organizational policies.

### Adding a language

1. Register the locale in `astro.config.mjs` under `locales`, using a URL prefix and its
   BCP 47 `lang` (for example, `fr: { label: 'Français', lang: 'fr' }`). English remains
   the root/default locale.
2. Add the locale key and translated labels to each sidebar group's `translations` map.
   Page link labels come from each page's `sidebar.label`.
3. Add `src/content/i18n/<lang>.json` using the keys in `en.json`. Starlight falls back
   to English for missing custom UI strings. Add any new keys to the schema in
   `src/content.config.ts` and the English dictionary.
4. Translate pages under `src/content/docs/<locale>/`, preserving the English paths and
   slugs. Untranslated pages use the English content; Starlight displays a fallback
   notice on standard documentation pages, but not splash pages such as the homepage.
   See [Starlight internationalization](https://starlight.astro.build/guides/i18n/)
   for UI translations and locale configuration.

## License

SecAtlas is available under the [MIT License](LICENSE).

Bundled third-party skills retain their own licenses:
[Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) is
[Apache-2.0](.agents/skills/modern-web-guidance/LICENSE), and
[find-skills](https://github.com/vercel-labs/skills) is
[MIT](.agents/skills/find-skills/LICENSE). The
[accessibility-engineering skill](https://github.com/addyosmani/agent-skills) is
[MIT](.agents/skills/accessibility-engineering/LICENSE).
