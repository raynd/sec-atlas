# SecAtlas

[![Pages deploy](https://img.shields.io/github/actions/workflow/status/raynd/sec-atlas/pages.yml?label=pages%20deploy&logo=github)](https://github.com/raynd/sec-atlas/actions/workflows/pages.yml)
[![Site](https://img.shields.io/website?url=https%3A%2F%2Fraynd.github.io%2Fsec-atlas%2F&label=site)](https://raynd.github.io/sec-atlas/)
[![Last commit](https://img.shields.io/github/last-commit/raynd/sec-atlas)](https://github.com/raynd/sec-atlas/commits/main)
![Status](https://img.shields.io/badge/status-actively%20under%20development-yellow)
[![License: MIT](https://img.shields.io/github/license/raynd/sec-atlas)](LICENSE)
[![Release](https://img.shields.io/github/v/release/raynd/sec-atlas)](https://github.com/raynd/sec-atlas/releases)

SecAtlas is an interdisciplinary knowledge base that connects security subdomains.

[Explore SecAtlas](https://raynd.github.io/sec-atlas/default/)

## Why SecAtlas exists

It’s Monday morning at a clinic. At 8:10, the pharmacist checks a shipment of medicine.
**Delivered**, the screen says. The shelf is empty.

“I left it at reception,” the driver tells her. “Just inside the blue doors.”

She knows those doors. The clinic moved out of that building six weeks ago.

The supplier’s system has the right address. The driver’s printed route sheet still has the
old one. By nine, the driver has retrieved the shipment and brought it to the clinic.
The pharmacist has one more question: *Who signed for it over there?*

Security starts with a human need: to feel safe and to know whom and what we can trust.
In this example, protecting the ordering system is only part of the job. Someone also has
to update the route, control access to the building and verify the handoff. SecAtlas helps
you follow those connections and see where responsibility changes hands.

## Explore the eight applications

The **portal** connects seven specialist applications. Start with the
[security introduction](https://raynd.github.io/sec-atlas/default/introduction/overview/),
choose a [learning path](https://raynd.github.io/sec-atlas/default/start/learning-path/)
or look up a term in the [glossary](https://raynd.github.io/sec-atlas/default/reference/glossary/).
Each application has its own navigation and search index. Switch languages within a guide
or use the portal to move between domains.

| Domain | What you’ll find |
| --- | --- |
| [Cybersecurity](https://raynd.github.io/sec-atlas/cybersecurity/default/) | Technical guides on applications, networks, infrastructure, secure development and incident response |
| [Governance](https://raynd.github.io/sec-atlas/governance/default/) | An introduction to risk ownership, privacy, continuity and evidence |
| [Physical Security](https://raynd.github.io/sec-atlas/physical-security/default/) | An overview of how to protect people, buildings and equipment |
| [Personnel Security](https://raynd.github.io/sec-atlas/personnel-security/default/) | How responsibilities and access change when people join, move or leave |
| [OT, IoT and supply chains](https://raynd.github.io/sec-atlas/ot-iot-supply-chain/default/) | How industrial operations depend on connected devices and suppliers |
| [Strategic Security](https://raynd.github.io/sec-atlas/strategic-security/default/) | How hybrid threats combine disruption, cyber operations and information manipulation |
| [Incident Archive](https://raynd.github.io/sec-atlas/incident-archive/default/) | Source-checked incident reporting, historical cases and defensive lessons |

For a shorter visit, try the [quick reference](https://raynd.github.io/sec-atlas/default/start/quick-reference/).
The portal also includes exercises, diagrams, [standards and regulations](https://raynd.github.io/sec-atlas/default/reference/standards-and-regulations/)
and a selection of recent additions to CISA’s Known Exploited Vulnerabilities catalog.

## Use the material responsibly

SecAtlas is for learning. It doesn’t replace a security assessment, legal advice or your
organization’s policies. Some material is AI-assisted. Check current primary sources before
acting on guidance. Practice only in an isolated lab or on systems you have explicit authority to test.

An article’s review label records who checked that language version and when. It doesn’t
cover later edits, external sites or changing alert data. No review recorded means exactly that.

## Contribute or report a problem

For a correction, [open an issue](https://github.com/raynd/sec-atlas/issues) with the page URL,
language and supporting source. For translations, new articles or code changes, see the
[contributing guide](CONTRIBUTING.md) and [Code of Conduct](CODE_OF_CONDUCT.md).
**Report suspected vulnerabilities privately** using the [security policy](SECURITY.md).

## Run locally

The eight Astro/Starlight apps share a pnpm workspace, Markdoc tooling and UI components.
Use Node.js 26 (as in CI), pnpm 11.25.0 and Python 3.9 or later for the combined build.

```sh
git clone https://github.com/raynd/sec-atlas.git
cd sec-atlas
pnpm install --frozen-lockfile
pnpm dev
```

Open the [local portal](http://localhost:4322/sec-atlas/default/). `pnpm dev` starts **only
the portal** in the background. Use `pnpm dev cybersecurity` for a second app, or start
with `pnpm dev:all` for cross-domain navigation. Use `pnpm status all` and `pnpm stop all`
to manage the servers. Start the Incident Archive independently with `pnpm dev incident-archive`
on port 4329. No private fonts are needed.

## Build and deploy

```sh
pnpm build
pnpm preview --background
```

Open the [combined preview](http://localhost:4321/sec-atlas/) and run `pnpm preview stop`
when finished. The build checks all eight apps and composes **`dist/pages/`** for static
hosting at `/sec-atlas/`. The [Pages workflow](.github/workflows/pages.yml) adds the alert
snapshot when available and publishes one artifact. A local build needs no live feed.

See [architecture and deployment](docs/architecture.md) for individual app commands,
routes, validation, optional Node hosting and Docker Compose.

## Licensing and attribution

The [MIT License](LICENSE) covers original SecAtlas software and its associated software
documentation. It is not a blanket license for the educational collection, translations,
examples, diagrams, artwork or branding. Their reuse needs a rights review where no terms
are stated. Third-party software, fonts, data and agent skills retain their own terms.

Read the [third-party notices and open rights questions](THIRD_PARTY_NOTICES.md) and
[dependency inventory](docs/dependencies.md) before redistribution. IBM Plex Sans and
Fira Code ship with their OFL notices. No proprietary fonts are bundled or required.
