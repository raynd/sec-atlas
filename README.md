# SecAtlas

[![License: Content CC BY-NC-SA 4.0](https://img.shields.io/badge/license-CC%20BY--NC--SA%204.0%20(content)-blue.svg)](https://creativecommons.org/licenses/by-nc-sa/4.0/)
[![License: Code MIT](https://img.shields.io/badge/license-MIT%20(code)-lightgrey.svg)](LICENSE)
[![Last commit](https://img.shields.io/github/last-commit/raynd/sec-atlas/main.svg?date_format=short&style=flat-square)](https://github.com/raynd/sec-atlas/commits/main)
[![Node.js](https://img.shields.io/badge/Node.js-26-339933.svg?logo=node.js&logoColor=white)](https://nodejs.org/)
[![pnpm](https://img.shields.io/badge/pnpm-11.25-F69220.svg?logo=pnpm&logoColor=white)](https://pnpm.io/)

**Security matters**. As the second level of [Maslow's hierarchy of needs](https://en.wikipedia.org/wiki/Maslow%27s_hierarchy_of_needs), safety is fundamental to every human. Security is what makes that safety possible — protecting human life first, and with it digital infrastructure, industrial resilience, governance, social cohesion, and public operations, since human life is woven through all of them.

SecAtlas aims to provide an interdisciplinary security knowledge base that connects these domains, offers structured learning resources, and makes complex security topics accessible through a unified portal.


**Explore SecAtlas:** [Open the Portal](https://raynd.github.io/sec-atlas/)

---

## Table of contents

- [Why SecAtlas exists](#why-secatlas-exists)
- [Applications and security domains](#applications-and-security-domains)
  - [Application structure](#application-structure)
  - [Portal](#portal)
  - [Security domains](#security-domains)
  - [Incident Archive](#incident-archive)
- [Use the material responsibly](#use-the-material-responsibly)
- [Developer and contributor guide](#developer-and-contributor-guide)
  - [Technology stack](#technology-stack)
  - [Repository structure](#repository-structure)
  - [Application architecture](#application-architecture)
  - [Shared packages](#shared-packages)
  - [Working with content](#working-with-content)
  - [Practical tips](#practical-tips)
- [Run locally](#run-locally)
  - [Prerequisites](#prerequisites)
  - [Start the Portal](#start-the-portal)
  - [Start an individual application](#start-an-individual-application)
  - [Start all applications](#start-all-applications)
  - [Check and stop applications](#check-and-stop-applications)
- [Build and validation](#build-and-validation)
  - [Build an individual application](#build-an-individual-application)
  - [Build the complete project](#build-the-complete-project)
  - [Quality checks](#quality-checks)
- [Deployment](#deployment)
  - [Standalone Node.js server](#standalone-nodejs-server)
  - [Docker](#docker)
- [Contributing](#contributing)
  - [Contribution workflow](#contribution-workflow)
  - [Documentation standards](#documentation-standards)
- [Further documentation](#further-documentation)
- [Licensing and attribution](#licensing-and-attribution)

---

## Why SecAtlas exists

Security is often approached in isolated disciplines. Cybersecurity, governance, physical security, personnel security, operational technology and strategic security are frequently treated as separate subjects, even though real-world security challenges rarely respect these boundaries.

SecAtlas aims to connect these perspectives.

The project provides a structured knowledge base for understanding security as an interconnected discipline. It combines foundational concepts, practical guidance, technical explanations, standards, regulatory context and real-world examples.

The goal is to make security knowledge easier to discover, understand, maintain and apply.

SecAtlas is intended for security professionals, students, researchers, developers, decision-makers and anyone interested in understanding security beyond individual technical disciplines.

## Applications and security domains

SecAtlas consists of eight independent applications within one monorepo.

The applications share a common technical foundation and design system but maintain their own content, navigation and build configuration.

### Application structure

```text
SecAtlas
│
├── Portal
│   └── Main entry point and cross-domain navigation
│
├── Security Domains
│   ├── Cybersecurity
│   ├── Governance
│   ├── Physical Security
│   ├── Personnel Security
│   ├── OT, IoT and Supply Chains
│   └── Strategic Security
│
└── Incident Archive
    └── Independent collection of security incidents
```

### Portal

The Portal is the main application and central entry point to SecAtlas.

It provides orientation across the knowledge base and connects the individual security-domain applications.

[Open the Portal](https://raynd.github.io/sec-atlas/)

### Security domains

The six security domains represent the main subject areas of SecAtlas. Each domain is maintained as an independent application with its own documentation structure and navigation.

| Domain | Focus | Application |
|---|---|---|
| Cybersecurity | Information security, networks, systems, applications and digital threats | [Explore](https://raynd.github.io/sec-atlas/cybersecurity/en/) |
| Governance | Security governance, risk management, compliance and organizational controls | [Explore](https://raynd.github.io/sec-atlas/governance/en/) |
| Physical Security | Physical protection, facilities, infrastructure and environmental security | [Explore](https://raynd.github.io/sec-atlas/physical-security/en/) |
| Personnel Security | Human factors, insider threats, awareness and personnel-related risks | [Explore](https://raynd.github.io/sec-atlas/personnel-security/en/) |
| OT, IoT and Supply Chains | Operational technology, connected devices, industrial environments and supply-chain security | [Explore](https://raynd.github.io/sec-atlas/ot-iot-supply-chain/en/) |
| Strategic Security | Strategic risk, resilience, geopolitical developments and security planning | [Explore](https://raynd.github.io/sec-atlas/strategic-security/en/) |

### Incident Archive

The Incident Archive is a separate application. It collects and organizes documented security incidents, events and case studies to support research, education and the understanding of real-world security challenges.

Incidents can provide useful context for multiple security domains, helping readers connect theoretical concepts with practical events.

[Explore the Incident Archive](https://raynd.github.io/sec-atlas/incident-archive/en/)

---

## Use the material responsibly

SecAtlas is an educational and informational knowledge resource.

The content is intended to support understanding, research and professional development. It does not replace professional advice, formal risk assessments, legal counsel, organizational policies or applicable regulatory requirements.

Security recommendations should always be evaluated in the context of the relevant organization, environment, threat landscape and legal framework.

Where possible, content references authoritative sources, standards, regulations and technical documentation. Readers should verify current requirements and source material before relying on them for operational or compliance decisions.

---

## Developer and contributor guide

SecAtlas is an eight-application monorepo built around Astro, Starlight, Markdoc and pnpm workspaces.

Each application can be developed and built independently. Shared packages provide common components, styles, configuration and content tooling.

### Technology stack

| Technology | Purpose |
|---|---|
| Astro 7 | Application framework and static-site generation |
| Starlight | Documentation layout, navigation and search |
| Markdoc | Structured content and reusable semantic components |
| TypeScript | Configuration and type checking |
| Mermaid | Diagrams and visual explanations |
| pnpm workspaces | Monorepo and dependency management |
| Biome | Linting and formatting |
| Python 3 | Build composition and static-site validation |

### Repository structure

```text
sec-atlas/
├── apps/
│   ├── portal/
│   ├── cybersecurity/
│   ├── governance/
│   ├── physical-security/
│   ├── personnel-security/
│   ├── ot-iot-supply-chain/
│   ├── strategic-security/
│   └── incident-archive/
│
├── packages/
│   ├── ui/
│   │   └── Shared components, styles, tokens and navigation
│   ├── config/
│   │   └── Shared Astro and Starlight configuration
│   └── content-tools/
│       └── Markdoc, schemas and content validation
│
├── docs/
│   └── Architecture and migration documentation
│
├── scripts/
│   └── Development, build and deployment tools
│
├── tests/
│   └── Automated regression tests
│
├── dist/
│   └── pages/
│
├── Dockerfile
├── compose.yaml
├── package.json
└── pnpm-workspace.yaml
```

The pnpm workspace includes `apps/*` and `packages/*`.

Run workspace commands from the repository root unless a command explicitly specifies otherwise.

### Application architecture

The application registry in `packages/ui/navigation.mjs` is the source of truth for application IDs, URL prefixes, development ports, localized names, navigation and composition settings.

| Application | ID | Development port |
|---|---|---:|
| Portal | `portal` | 4322 |
| Cybersecurity | `cybersecurity` | 4323 |
| Governance | `governance` | 4324 |
| Physical Security | `physical-security` | 4325 |
| Personnel Security | `personnel-security` | 4326 |
| OT, IoT and Supply Chains | `ot-iot-supply-chain` | 4327 |
| Strategic Security | `strategic-security` | 4328 |
| Incident Archive | `incident-archive` | 4329 |

The applications are independently buildable. The Portal provides the central entry point, while the specialist applications maintain their own content and navigation.

All applications support English (`en`) and German (`de`).

Public routes are registered independently of source-file paths. Preserve existing public slugs when changing content or reorganizing files.

### Shared packages

The shared packages are intended to prevent duplication and maintain consistency across applications.

- `packages/ui` contains reusable interface components, design tokens, styles and navigation functionality.
- `packages/config` contains shared Astro and Starlight configuration.
- `packages/content-tools` contains content-related tooling, Markdoc integration and validation functionality.

Changes to shared packages can affect multiple applications. Test all affected applications before submitting changes.

Prefer shared components, semantic design tokens and common configuration over application-specific copies.

### Working with content

Content belongs to the application that owns the subject.

Article sources are stored under:

```text
apps/<app-id>/src/content/docs/
├── en/
└── de/
```

Articles use the `.mdoc` format.

When adding or changing content:

1. Identify the owning application.
2. Maintain equivalent English and German versions.
3. Preserve existing public slugs and URLs.
4. Add new pages to the application's `sidebar.mjs` in the intended editorial position.
5. Use authoritative primary sources wherever possible.
6. Include references for factual and technical claims.
7. Distinguish mandatory requirements from recommendations and examples.
8. Date claims that may change over time.
9. Add review metadata only after a person has actually reviewed that language version.

For links between applications, use application-relative public routes rather than local development ports or hard-coded deployment prefixes.

Examples:

```text
/cybersecurity/de/frontend/xss/
/portal/en/reference/glossary/
```

The application registry and shared link utilities handle application routing.

### Practical tips

- Follow a development server with `pnpm logs <app>` and list running applications with `pnpm status <app>`. Both accept an application ID or `all`.
- Each development server enforces its registered port (4322–4329). If a port is already in use, stop the conflicting instance with `pnpm stop <app>` before starting another.
- Commits run through Husky and lint-staged, so Biome formats and checks staged files automatically. Keep changes focused so these checks stay fast.
- `pnpm validate` is the full gate — type checking, linting, the test suite, a standalone Node build and the complete static build. Run it before opening a pull request that touches shared code.
- When a change affects a shared package, rebuild every application it reaches with `pnpm build:all` rather than only the one you were working in.

---

## Run locally

### Prerequisites

Install the following tools:

- Node.js 26
- pnpm 11.25.0
- Python 3.9 or later
- Git

Clone the repository:

```bash
git clone https://github.com/raynd/sec-atlas.git
cd sec-atlas
```

Install dependencies:

```bash
pnpm install
```

### Start the Portal

The default development command starts the Portal:

```bash
pnpm dev
```

The Portal is available at:

```text
http://localhost:4322/
```

### Start an individual application

To start a specific application:

```bash
pnpm dev cybersecurity
```

Replace `cybersecurity` with the desired application ID.

### Start all applications

To start all eight applications:

```bash
pnpm dev:all
```

The development applications use ports 4322–4329.

### Check and stop applications

Check the running applications:

```bash
pnpm status all
```

Stop the running applications:

```bash
pnpm stop all
```

### Incident Archive

The Incident Archive can also be started independently:

```bash
pnpm dev incident-archive
```

It uses port 4329.

---

## Build and validation

### Build an individual application

```bash
pnpm build:app cybersecurity
```

This builds the selected application independently.

The individual application build writes to its own `dist/` directory. It does not update the combined deployment artifact.

### Build the complete project

```bash
pnpm build
```

The full build performs the application builds and composes their outputs into:

```text
dist/pages/
```

This directory contains the combined static-site artifact used for deployment.

### Quality checks

Run the available checks from the repository root:

```bash
# Type checking
pnpm typecheck

# Linting
pnpm lint

# Automated tests
pnpm test

# Full validation sequence
pnpm validate
```

For content changes, also run the application-specific checks:

```bash
pnpm test:app cybersecurity
pnpm build:app cybersecurity
```

The application content check validates the content structure and inventory. It does not replace the automated test suite.

For UI or application changes, inspect affected pages in both languages and themes. Check internal links, diagrams, responsive layouts, keyboard navigation and browser-console errors.

---

## Deployment

SecAtlas is deployed as a combined static website through GitHub Pages.

The deployment process consists of two main stages:

1. Each application is built independently.
2. The composition process combines the individual outputs into one static-site artifact.

```text
       apps/*
          │
          ▼
    Individual builds
          │
          ▼
      Composition
          │
          ▼
      dist/pages/
          │
          ▼
      GitHub Pages
```

The resulting website is published under:

```text
/sec-atlas/
```

The Portal occupies the root of the deployment path. Each specialist application is mounted under its own application prefix.

GitHub Actions validates and deploys the combined artifact.

### Standalone Node.js server

For self-hosting outside GitHub Pages, SecAtlas can run as a single Node.js server:

```bash
pnpm build:node
pnpm check:node
HOST=127.0.0.1 PORT=4321 pnpm start
```

Open `http://127.0.0.1:4321/` and stop the foreground server with Ctrl+C. Unlike the Pages artifact, this build uses `/` as its base path and serves the combined site from one Node process, including the portal's live `api/security-alerts` endpoint. `pnpm check:node` exercises the compiled server and API with a synthetic upstream.

When deploying on another hostname, review the `origin` in the application registry along with canonical URLs, alternate links and sitemap locations.

### Docker

With Docker Engine and the Compose plugin running, build and start the whole site in a container:

```bash
pnpm docker:start
```

This builds the image from source, starts the service, waits for its health check and then opens `http://127.0.0.1:4321/` in your browser. Pass `--no-open` to skip the browser:

```bash
pnpm docker:start --no-open
```

Set `SECATLAS_PORT` to publish on a different host port (the default is 4321):

```bash
SECATLAS_PORT=8080 pnpm docker:start --no-open
```

Stop the service with `pnpm docker:stop`. The container is a Node deployment served at `/`, not the GitHub Pages artifact.

---

## Contributing

Contributions are welcome.

SecAtlas is an evolving knowledge base. Improvements to technical accuracy, documentation, translations, navigation, accessibility and application functionality are valuable.

### Contribution workflow

1. Open an issue for substantial changes before starting implementation.
2. Create a focused feature or fix branch.
3. Make the change in the owning application or shared package.
4. Run the relevant content, build and validation checks.
5. Review affected pages in English and German.
6. Submit a pull request describing the change, affected applications, languages, sources and checks performed.

Use Conventional Commit messages.

Examples:

```text
docs: improve incident archive introduction
feat(cybersecurity): add network security guide
fix(ui): correct application navigation
```

For factual corrections, include the page URL, language, proposed wording and supporting source.

Report suspected security vulnerabilities through the private reporting process rather than public issues.

### Documentation standards

Contributions should aim for:

- Technical accuracy and verifiable claims.
- Clear and consistent terminology.
- Readable structure and meaningful navigation.
- Appropriate references to primary sources.
- Consistent English and German content.
- Accessible presentation and semantic markup.
- Separation of facts, interpretations and recommendations.

Avoid duplicating content across applications. Where a topic overlaps multiple security domains, establish a clear primary location and link to related material.

---

## Further documentation

The following repository documents provide additional information:

- [Architecture and application routing](docs/architecture.md)
- [Contribution guidelines](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Security policy](SECURITY.md)
- [Third-party notices and licensing](THIRD_PARTY_NOTICES.md)

---

## Licensing and attribution

* **Content:** Licensed under the **[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License (CC BY-NC-SA 4.0)](https://creativecommons.org/licenses/by-nc-sa/4.0/)**.
* **Code:** Licensed under the **[MIT License](LICENSE)**.
* **Sources & AI Assistance:** Parts of this knowledge base are AI-assisted and synthesized from publicly available resources. Referenced works, trademarks, standards, and other third-party materials remain the property of their respective owners and may be subject to separate copyright or licensing terms.

Under the CC BY-NC-SA 4.0 license for content, you are free to share and adapt the material under the following terms:

- **Attribution** – Give appropriate credit, provide a link to the license, and indicate if changes were made.
- **NonCommercial** – Do not use the material for commercial purposes.
- **ShareAlike** – Distribute adaptations under the same license.

See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for additional information.


---

**SecAtlas – Connecting security knowledge across disciplines.**
