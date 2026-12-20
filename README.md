# SecAtlas

SecAtlas is an independent, open-source guide to **security and how its subdomains connect**.

**[Read in English](https://raynd.github.io/sec-atlas/default/) · [Auf Deutsch lesen](https://raynd.github.io/sec-atlas/de/)**

## Why SecAtlas exists

Imagine it’s Monday morning at a clinic. At 8:10, the pharmacist checks the status of a shipment of medicine. **Delivered**, the screen says. The shelf is empty.

“I left it at reception,” the driver tells her over the phone. “Just inside the blue doors.”

She knows those doors. The clinic moved out of that building six weeks ago.

The supplier’s system has the right address. The driver’s printed route sheet still has the old one. By nine, the driver has retrieved the shipment and brought it to the clinic. The pharmacist has one more question: *Who signed for it over there?*

At its heart, security is about something deeply human: **the need to feel safe, protected, and able to trust the world around us.**

In Abraham Maslow’s hierarchy of needs, safety is one of the fundamental human needs. Alongside the need for food, shelter, and other essentials, people need protection from harm, stability, and a degree of certainty about their environment. Without these foundations, it becomes difficult to focus on the things that allow individuals, communities, and organizations to develop and thrive.

Security helps create these conditions. But safety does not come from a single protective measure or technology. It emerges from the way people, physical environments, information, technology, processes, and responsibilities work together.

Protecting the ordering system is a [cybersecurity](https://raynd.github.io/sec-atlas/cybersecurity/default/cybersecurity-domain/overview/) task. Getting the medicine to the right person also depends on accurate records, clear responsibilities, and a way to verify the handoff. **SecAtlas brings those parts of security together** so you can understand their connections and spot gaps before people are left waiting.

## What you can explore

- **[Security](https://raynd.github.io/sec-atlas/default/introduction/overview/)** — Start with shared concepts such as threats, risk, and resilience. Compare [security subdomains](https://raynd.github.io/sec-atlas/default/security-subdomains/overview/) to see how physical, personnel, and information security overlap with IT security, operational technology (OT) security, and cybersecurity.
- **[Learning](https://raynd.github.io/sec-atlas/default/start/learning-path/)** — Choose a path by role or available time. Use diagrams, worked examples, and hands-on exercises to apply cybersecurity principles to a system you know.
- **[References](https://raynd.github.io/sec-atlas/default/start/quick-reference/)** — Look up a term in the [glossary](https://raynd.github.io/sec-atlas/default/reference/glossary/), compare [standards and regulations](https://raynd.github.io/sec-atlas/default/reference/standards-and-regulations/), or follow a topic back to its primary sources.

You can also explore how [governance](https://raynd.github.io/sec-atlas/governance/default/cybersecurity-domain/non-technical/overview/) shapes responsibility, how [connected devices depend on suppliers](https://raynd.github.io/sec-atlas/ot-iot-supply-chain/default/ot-iot-supply-chain/overview/) affect security, and how [hybrid threats](https://raynd.github.io/sec-atlas/strategic-security/default/fundamentals/hybrid-warfare/) can affect society.

[Contributing](#contributing) · [Code of Conduct](#code-of-conduct) · [Technology](#technology) · [Local development](#local-development) · [Deployment](#hosting-and-deployment)

## Using SecAtlas responsibly

SecAtlas is educational. Some content is AI-assisted and may be inaccurate, incomplete, or outdated. Check guidance against current primary sources and your organization’s policies. Practice only in isolated labs or on systems you own or have explicit permission to test.

Articles show whether a human review has been recorded. A review covers the written guidance in that language at the stated date, not live alerts, external sites, or subsequent changes.

## Contributing

Corrections, translations, worked examples, and code contributions are welcome. [Open an issue](https://github.com/raynd/sec-atlas/issues) to flag outdated information, report a broken link, or discuss a substantial change before starting. For a correction, include the page, language, and a source that supports the change.

1. Keep each pull request focused. Explain what changed, why, and how you checked it.
2. Cite primary sources for security claims. Distinguish requirements from recommendations and label illustrative examples.
3. Keep English and German articles aligned in meaning and relative path. Preserve public slugs and add entries to the owning app's `sidebar.mjs`. See [adding an article](docs/architecture.md#adding-an-article).
4. Run `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build` before submitting. The [pull request workflow](.github/workflows/pull-request.yml) also checks the Pages build, links, and anchors.

Use [Conventional Commits](https://www.conventionalcommits.org/) for commits and PR titles, for example `docs: clarify risk assessment` or `fix: correct a broken link`. Git hooks run Biome on staged code through lint-staged and validate commit messages with commitlint.

### Human review metadata

Only record a review after a person has checked the entire localized article against appropriate primary sources. In the article’s frontmatter, use the reviewer’s agreed public name and actual review date. For example:

```yaml
review:
  reviewer: "Example reviewer"
  date: "2026-01-15"
```

## Code of Conduct

Please follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Technology

SecAtlas is a pnpm workspace with a portal and six independent Astro Starlight applications.
Each app owns its bilingual Markdoc articles, sidebar and Pagefind index.
**Search covers the current app**, not all seven. The [architecture and migration report](docs/architecture.md)
describes ownership, routes, shared packages, compatibility and how to add a domain.

Use **Portal → References → Design system** for live palettes, full-width landing grids, square-edge controls and Markdoc
examples ([English](apps/portal/src/content/docs/default/reference/design-system.mdoc) ·
[Deutsch](apps/portal/src/content/docs/de/reference/design-system.mdoc)). The [shared architecture](docs/architecture.md#design-system-boundaries)
explains how to extend the registry, shell and tokens.

All apps self-host variable IBM Plex Sans and Fira Code. See the [typography guide](docs/architecture.md#typography)
for the shared scale and the optional licensed MonoLisa setup. No private fonts are needed for a normal build.

## Local development

Use Node.js 26 (as in CI), pnpm 11.25.0 and Python 3.9+ (standard library only).
Run these commands from the repository root:

```sh
pnpm install --frozen-lockfile
pnpm dev:portal                 # http://localhost:4322/sec-atlas/
pnpm dev cybersecurity          # http://localhost:4323/sec-atlas/cybersecurity/
pnpm status cybersecurity
pnpm logs cybersecurity
pnpm stop cybersecurity
pnpm stop portal
pnpm dev:all                    # Start all apps for cross-app navigation
pnpm stop all

pnpm test:app cybersecurity     # Localized content and sidebar checks
pnpm build:app cybersecurity    # apps/cybersecurity/dist/
pnpm build                      # Build, compose and check dist/pages/ offline
pnpm preview --background       # http://localhost:4321/sec-atlas/
pnpm preview stop
pnpm validate                   # Type checks, lint, tests, standalone and static verification
```

Replace `cybersecurity` with any [registered app ID](packages/ui/navigation.mjs).
An individual dev server does not serve other apps. Start the destination app before following a cross-app link.

## Hosting and deployment

The [Pages workflow](.github/workflows/pages.yml) publishes one static artifact from `dist/pages/`
on pushes to `main`, hourly and on manual runs. The portal displays a validated CISA alert snapshot;
an offline build shows the unavailable state unless a snapshot is supplied. Do not publish test fixtures.
GitHub Pages needs no Node server.

For self-hosting with the live alerts API, run `pnpm build:node` then `pnpm start`,
or use `pnpm docker:start` and `pnpm docker:stop`. See [build and deployment](docs/architecture.md#build-and-deployment)
for the separate output formats and validation commands.