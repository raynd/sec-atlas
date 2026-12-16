# SecAtlas

[![Publish GitHub Pages](https://github.com/raynd/sec-atlas/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/raynd/sec-atlas/actions/workflows/pages.yml)

**An independent, bilingual cybersecurity learning and reference platform.**

**[Explore the live website](https://raynd.github.io/sec-atlas/)** ·
[View the source on GitHub](https://github.com/raynd/sec-atlas)

SecAtlas helps beginners and experienced IT professionals understand security concepts,
recognize common risks, and find authoritative references. It combines structured
learning paths with practical explanations and code examples. Content is available in
English and German.

SecAtlas is educational: it is not a security product, vulnerability scanner, or managed
security service. Its examples are not a substitute for an assessment of your systems.

## What you can learn

- **Fundamentals:** confidentiality, integrity and availability; security principles;
  threat actors, attack techniques and threat modeling.
- **Application security:** OWASP risk lists, XSS, injection, CSRF, SSRF, browser security,
  authentication, authorization, secure coding, and software supply chains.
- **Network and operations:** network attacks and defenses, logging and monitoring,
  vulnerability management, secure development, and incident response.
- **Practice and reference:** local exercises, a quick reference, a glossary, standards
  and regulations, and links to vulnerability databases and primary sources.

The knowledge base is intended to be maintained and expanded; coverage is not exhaustive.
Practice only in isolated environments or on systems you are explicitly authorized to test.

### Learning features

English is the default language; use the language selector for German. The site includes
full-text search, time- and role-based learning paths, related-concept links, Mermaid
diagrams, and light and dark themes. Selected pages offer interactive knowledge checks:
answer disclosures work without JavaScript and do not store or send answers.

SecAtlas has not undergone a complete accessibility audit. Keyboard and screen-reader
access, contrast, zoom, and text alternatives for diagrams still need review; accessibility
conformance is not claimed.

## Technology

| Technology | Purpose |
| --- | --- |
| [Astro](https://astro.build/) and [Starlight](https://starlight.astro.build/) | Site generation, documentation navigation, search, localization, and themes |
| [Markdoc](https://markdoc.dev/) and [Mermaid](https://mermaid.js.org/) | Structured articles, reusable components, and diagrams |
| TypeScript and JavaScript | Alert handling, browser behavior, tooling, and tests |
| Node.js and [pnpm](https://pnpm.io/) | Standalone server, API, package management, and project scripts |
| GitHub Actions and GitHub Pages | Automated builds and static hosting |
| Docker and Compose | Local containerized Node deployment |

## Hosting and deployment

The [public website](https://raynd.github.io/sec-atlas/) is hosted on **GitHub Pages**;
the [repository](https://github.com/raynd/sec-atlas) is public on GitHub. Pages serves
static output, not a continuously running application server, and cannot run the Node API.

The [Pages workflow](.github/workflows/pages.yml) runs on pushes to `main`, on an hourly
schedule at minute 17 (`17 * * * *`), and by manual workflow dispatch. It installs
dependencies, runs tests, builds the site, prepares the CISA snapshot, validates the
generated output, and uploads and deploys the Pages artifact. The Pages build uses the
`/sec-atlas/` base path and its public canonical URL.

```mermaid
flowchart LR
  Trigger["Push, schedule, or manual run"] --> Build["Install, test, and build"]
  Build --> Snapshot["Prepare CISA snapshot"]
  Snapshot --> Validate["Validate and upload"]
  Validate --> Pages["Deploy to GitHub Pages"]
```

The [pull-request workflow](.github/workflows/pull-request.yml) tests both the Node and
Pages builds, locale parity, and internal links. It uses a synthetic snapshot for static
validation and does not deploy.

## CISA KEV Top 5

The homepage shows up to five of the most recently added vulnerabilities from the official
[CISA Known Exploited Vulnerabilities catalog](https://www.cisa.gov/known-exploited-vulnerabilities-catalog),
using its [JSON feed](https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json).
Entries are sorted by `dateAdded`, most recent first. The selection is **not the five most
severe vulnerabilities**, a risk ranking, or a personalized assessment of exposure. The
panel displays the catalog release and successful fetch timestamps in the viewer's local
time zone.

### GitHub Pages snapshot

During each Pages workflow run, SecAtlas attempts to fetch and validate the feed and
generate a static snapshot. The hourly schedule normally refreshes the published snapshot,
but GitHub scheduling, build and deployment time, or upstream availability can delay it.
It is **not a live feed**.

If refresh fails, the workflow attempts to reuse a previously validated snapshot from the
GitHub Actions cache and marks it stale. The interface also warns when a snapshot is at
least 24 hours old or has an invalid timestamp. Caches can expire or be evicted, so
fallback is not guaranteed. If no valid snapshot is available, the documentation can
still deploy and the alert panel reports that alerts are unavailable. Consult CISA
directly when current information matters.

### Node API

In the standalone Node deployment, `/api/security-alerts` fetches and validates the feed
dynamically. Each process caches successful results in memory for one hour. After a
failed refresh it retries after five minutes and may return visibly stale data for up to
24 hours; without usable data, the API returns HTTP 503. This cache is separate from the
Pages snapshot and its deployment schedule.

The alert panel requires JavaScript, and CISA entry details are in English. The Node API
requires outbound HTTPS access. GitHub Pages ignores `public/_headers`, and the standalone
Node server does not apply it; configure appropriate headers at the hosting layer or
reverse proxy.

## Local development

Use **Node.js 24** and the pnpm version pinned in `package.json` (**11.25.0**). Git is
required to clone the repository.

```sh
git clone https://github.com/raynd/sec-atlas.git
cd sec-atlas
pnpm install --frozen-lockfile
pnpm dev
```

Open <http://localhost:4321/>. For a production build, preview, or standalone Node server:

```sh
pnpm build
pnpm preview
# Or, instead of preview:
pnpm start
```

`pnpm start` runs the built Node server. Set `HOST` and `PORT` if needed. The default local
build uses root-relative routes; the Pages-specific base path is enabled with
`SECATLAS_PAGES=true`.

## Docker

Install Docker with Compose, start the Docker daemon, and have Node.js and pnpm available
to run the launcher:

```sh
pnpm docker:start                       # build, start, wait for health, and open browser
pnpm docker:start --no-open             # do not open a browser
SECATLAS_PORT=8080 pnpm docker:start    # use a different host port
pnpm docker:stop                        # stop the Compose service
```

The service binds to `127.0.0.1:4321` by default. The first build downloads the Node image
and project dependencies. The container runs the Node app and API; loading the alert panel
causes the server to request the public CISA feed.

## Project structure

```text
src/
├── content/docs/       English articles; German counterparts under de/
├── content/i18n/       Localized interface strings
├── components/         Starlight overrides and Markdoc components
├── styles/             Native CSS and design tokens
├── pages/api/          Node-backed API endpoint
├── lib/                Alert service and shared logic
└── scripts/            Browser-side behavior
scripts/                Snapshot, build-validation, and Docker scripts
tests/                  Automated tests and fixtures
.github/workflows/      Pull-request checks and Pages deployment
astro.config.mjs        Astro, Starlight, locales, sidebar, and adapter
markdoc.config.mjs      Markdoc components and link handling
Dockerfile, compose.yaml
```

## Content quality and safety

Some content was drafted or improved with AI assistance. It may be inaccurate, outdated,
or unverified; the project does **not** claim comprehensive fact-checking. Human review
and corrections are important, but not every page has been reviewed. Verify
security-critical guidance against current primary sources and your organization's
requirements. This material does not replace professional security assessments or policy.

Pages without review metadata show **“No human review recorded.”** A review badge records
a named human reviewer and date for that page's written guidance; it is not a guarantee of
current correctness and does not cover live alerts, linked sites, or later shared-component
changes. English and German reviews are separate. A successful build or automated link
check does not establish that a claim is correct, current, or supported by its source.

Do not publish credentials, tokens, private company documents, or other sensitive
information in issues or pull requests.

## Project status

SecAtlas is a public cybersecurity knowledge base in active development, with educational
content in English and German. Community contributions and corrections are welcome.

## Contributing

Use [GitHub Issues](https://github.com/raynd/sec-atlas/issues) to report incorrect or
outdated information, broken links, or technical problems, and to suggest topics,
improvements, or translations. Code and documentation pull requests are welcome.

1. Open an issue for a substantial change or choose an existing issue.
2. Make a focused change and support security claims with authoritative primary sources.
   Keep English and German content aligned by slug and update `astro.config.mjs` when
   adding a sidebar page.
3. Run the existing checks and describe your sources and verification in the pull request:

   ```sh
   pnpm test
   pnpm build
   ```

The PR workflow also validates a Pages build and generated links. To add a human-review
badge, a human must review the entire page's written security guidance against appropriate
primary sources and record their name or agreed public identifier and actual review date:

```yaml
review:
  reviewer: "Reviewer name"
  date: "2026-01-15"
```

Do not add this for AI drafting or automated checks. Remove the metadata when changing
page content unless a human reviews the updated page and records the new date.

## License and acknowledgements

SecAtlas is released under the [MIT License](LICENSE). It uses the frameworks linked above
and draws on primary resources from [OWASP](https://owasp.org/), [MITRE](https://www.mitre.org/),
[NIST](https://www.nist.gov/), [CISA](https://www.cisa.gov/), [ENISA](https://www.enisa.europa.eu/),
[BSI](https://www.bsi.bund.de/), [MDN](https://developer.mozilla.org/), and
[IETF RFCs](https://www.rfc-editor.org/). References do not imply endorsement or affiliation.

Bundled third-party skills retain their own licenses:
[Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance)
([Apache-2.0](.agents/skills/modern-web-guidance/LICENSE)),
[find-skills](https://github.com/vercel-labs/skills)
([MIT](.agents/skills/find-skills/LICENSE)), and
[accessibility-engineering](https://github.com/addyosmani/agent-skills)
([MIT](.agents/skills/accessibility-engineering/LICENSE)).
