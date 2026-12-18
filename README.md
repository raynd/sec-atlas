# SecAtlas

[![Publish GitHub Pages](https://github.com/raynd/sec-atlas/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/raynd/sec-atlas/actions/workflows/pages.yml)

**An independent cybersecurity knowledge, learning, and reference platform.**

[Explore SecAtlas](https://raynd.github.io/sec-atlas/) · [View source on GitHub](https://github.com/raynd/sec-atlas)

## About SecAtlas

Cybersecurity is no longer just an IT concern. It is an essential part of how individuals, organizations, businesses, governments, and societies operate in an increasingly connected world.

Almost everything we depend on involves digital systems: personal information, communication, financial services, healthcare, industrial infrastructure, cloud platforms, software, and critical services. Protecting these systems requires more than technology alone. It requires understanding risks, recognizing threats, making informed decisions, and building the ability to prevent, withstand, detect, and respond to security incidents.

**SecAtlas is an evolving knowledge platform designed to make cybersecurity understandable, accessible, and practical.**

It brings together fundamental concepts, security principles, technical explanations, real-world examples, practical guidance, and authoritative references. It aims to help readers build a structured understanding of cybersecurity, whether they are discovering the subject for the first time or expanding existing IT and security knowledge.

Cybersecurity is a continuous process, not a destination. SecAtlas approaches it as a combination of understanding, prevention, protection, detection, response, recovery, and improvement.

## Where cybersecurity begins

Effective cybersecurity starts with understanding what needs protection, why it matters, and what could go wrong.

Before selecting security tools or implementing technical controls, it is important to understand the assets involved, their value, their exposure, and the potential consequences of compromise.

This includes:

- **People:** Users, administrators, developers, decision-makers, and the human factor in security.
- **Information:** Personal data, credentials, business information, intellectual property, and sensitive records.
- **Systems:** Computers, servers, operating systems, applications, networks, and connected devices.
- **Infrastructure:** Cloud environments, communication systems, industrial systems, and critical services.
- **Processes:** Access management, software development, operations, incident handling, and organizational policies.

Security is built through the combination of people, processes, and technology. Weaknesses in any of these areas can create opportunities for attackers.

## The cybersecurity lifecycle

SecAtlas explores cybersecurity as an ongoing cycle of activities rather than a collection of isolated technologies.

### 1. Understand and assess

Establish a foundation for making security decisions.

- Security fundamentals and terminology.
- Assets, attack surfaces, and exposure.
- Threat actors, motivations, and capabilities.
- Vulnerabilities, risks, and potential impact.
- Security principles and threat modeling.
- [Hybrid threats](https://raynd.github.io/sec-atlas/fundamentals/hybrid-warfare/) and [connected-device dependencies](https://raynd.github.io/sec-atlas/network/iot-security/).

### 2. Prevent and reduce risk

Reduce the likelihood and potential impact of security incidents.

- Security awareness and human factors.
- Secure configurations and system hardening.
- Identity and access management.
- Secure software development.
- Patch and vulnerability management.
- Data protection and backup strategies.
- Security architecture and defense in depth.
- IoT procurement, supported firmware and supply-chain risk.

### 3. Protect and defend

Implement measures to protect systems and information against threats.

- Network and application security.
- Endpoint and infrastructure protection.
- Authentication and authorization.
- Encryption and secure communication.
- Firewalls and security controls.
- Logging, monitoring, and security operations.
- Cloud and infrastructure security.
- Connected-device segmentation and critical infrastructure protection.

### 4. Detect and investigate

Recognize suspicious activity and understand what is happening.

- Security monitoring and alerting.
- Indicators of compromise.
- Log analysis and event correlation.
- Threat intelligence.
- Vulnerability and exposure assessment.
- Incident investigation.
- Device behavior and potential information manipulation.

### 5. Respond and recover

Security incidents can happen even when preventive measures are in place. The ability to react effectively is therefore essential.

- Incident response and containment.
- Incident analysis and evidence preservation.
- Eradication and system recovery.
- Business continuity and disaster recovery.
- Communication and escalation.
- Lessons learned and corrective actions.
- Coordinated crisis communication and safety-aware IoT recovery.

### 6. Adapt and improve

Cybersecurity evolves continuously as technology, threats, and organizational needs change.

- Emerging attack techniques.
- Artificial intelligence and security.
- Security standards and regulations.
- Threat intelligence and research.
- Security architecture improvements.
- Continuous assessment and security maturity.
- Updating resilience plans and retiring unsupported devices.

## What you can learn

SecAtlas starts with concepts shared across security disciplines, then shows how they apply in cybersecurity and other domains.

| Area | Topics |
| --- | --- |
| Security foundations | Assets, protection objectives, risk, actors and motivations, threats and attacks, defense and resilience |
| Cybersecurity fundamentals | Information security objectives (CIA triad), cybersecurity principles, cyber threat actors, attack surfaces and threat modeling |
| Application security | OWASP, XSS, injection, CSRF, SSRF, browser security, authentication, authorization, and secure coding |
| Network security | Network protocols, network attacks, segmentation, firewalls, secure communication, and network defense |
| Hybrid threats and geopolitical security | [Hybrid warfare and threats](https://raynd.github.io/sec-atlas/fundamentals/hybrid-warfare/), cyber warfare and state-sponsored operations, information warfare, influence operations, and societal resilience |
| Connected systems | [IoT security, IIoT and OT](https://raynd.github.io/sec-atlas/network/iot-security/), connected devices, lifecycle security, and critical infrastructure considerations |
| Infrastructure and operations | System hardening, logging, monitoring, vulnerability management, and security operations |
| Identity and access | Authentication, authorization, identity management, credentials, and access control |
| Threats and vulnerabilities | Common vulnerabilities, exploitation concepts, attack techniques, threat intelligence, and vulnerability databases |
| Incident response | Detection, investigation, containment, eradication, recovery, and lessons learned |
| Governance and compliance | Security policies, risk management, standards, regulations, and organizational responsibilities |
| Emerging technologies | Artificial intelligence, cloud security, automation, and evolving security challenges |
| Practical learning | Exercises, examples, quick references, glossary, and structured learning paths |

The knowledge base is intended to grow continuously. Coverage is not exhaustive, and topics may evolve as the platform develops.

**Practice responsibly:** Perform security testing only in isolated environments or on systems you own or are explicitly authorized to test.

## Learning experience

SecAtlas combines structured documentation with features designed to support exploration and continuous learning.

Current features include:

- Full-text search across the knowledge base.
- Structured learning paths based on time and role.
- Related concepts and interconnected articles.
- Mermaid diagrams and technical illustrations.
- Interactive knowledge checks on selected pages.
- Quick references and cybersecurity glossary.
- Light and dark themes.
- Localized content and interface support.

Interactive knowledge checks use answer disclosures that work without JavaScript and do not store or transmit answers.

SecAtlas is designed to accommodate additional languages as the knowledge base grows. Language support is an accessibility and content-delivery capability, not a limitation on the platform's subject matter or scope.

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

The [public website](https://raynd.github.io/sec-atlas/) is hosted on **GitHub Pages**. The [repository](https://github.com/raynd/sec-atlas) is public on GitHub.

GitHub Pages serves static output and does not run a continuously available application server. Consequently, it cannot run the Node API.

The [Pages workflow](.github/workflows/pages.yml) runs on pushes to `main`, on an hourly schedule at minute 17 (`17 * * * *`), and by manual workflow dispatch.

It installs dependencies, runs tests, builds the site, prepares the CISA snapshot, validates generated output, and uploads and deploys the Pages artifact.

The Pages build uses the `/sec-atlas/` base path and its public canonical URL.

```mermaid
flowchart LR
  Trigger["Push, schedule, or manual run"] --> Build["Install, test, and build"]
  Build --> Snapshot["Prepare CISA snapshot"]
  Snapshot --> Validate["Validate and upload"]
  Validate --> Pages["Deploy to GitHub Pages"]
```

The [pull-request workflow](.github/workflows/pull-request.yml) tests both the Node and Pages builds, localized content parity, and internal links. It uses a synthetic snapshot for static validation and does not deploy.

## CISA Known Exploited Vulnerabilities (KEV)

The homepage displays up to five of the most recently added vulnerabilities from the official [CISA Known Exploited Vulnerabilities catalog](https://www.cisa.gov/known-exploited-vulnerabilities-catalog), using its [JSON feed](https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json).

Entries are sorted by `dateAdded`, most recent first.

This selection is **not a ranking of the five most severe vulnerabilities**, a risk ranking, or a personalized assessment of exposure.

The panel displays the catalog release and successful fetch timestamps in the viewer's local time zone.

### GitHub Pages snapshot

During each Pages workflow run, SecAtlas attempts to fetch and validate the feed and generate a static snapshot.

The hourly schedule normally refreshes the published snapshot, but GitHub scheduling, build and deployment time, or upstream availability can delay it.

It is **not a live feed**.

If refresh fails, the workflow attempts to reuse a previously validated snapshot from the GitHub Actions cache and marks it stale. The interface also warns when a snapshot is at least 24 hours old or has an invalid timestamp.

Caches can expire or be evicted, so fallback is not guaranteed. If no valid snapshot is available, the documentation can still deploy and the alert panel reports that alerts are unavailable.

Consult CISA directly when current information matters.

### Node API

In the standalone Node deployment, `/api/security-alerts` fetches and validates the feed dynamically.

Each process caches successful results in memory for one hour. After a failed refresh, it retries after five minutes and may return visibly stale data for up to 24 hours. Without usable data, the API returns HTTP 503.

This cache is separate from the Pages snapshot and its deployment schedule.

The alert panel requires JavaScript, and CISA entry details are in English. The Node API requires outbound HTTPS access.

GitHub Pages ignores `public/_headers`, and the standalone Node server does not apply it. Configure appropriate headers at the hosting layer or reverse proxy.

## Local development

Use **Node.js 26** and the pnpm version pinned in `package.json` (**11.25.0**). Git is required to clone the repository. Node.js 26 does not include Corepack; install it separately if you use it to manage pnpm.

```sh
git clone https://github.com/raynd/sec-atlas.git
cd sec-atlas
pnpm install --frozen-lockfile
pnpm dev
```

Open <http://localhost:4321/>.

Run the code checks with:

```sh
pnpm lint
pnpm test
```

Git hooks run Biome on staged code and validate commit messages after installation.

For a production build, preview, or standalone Node server:

```sh
pnpm build
pnpm preview

# Or, instead of preview:
pnpm start
```

`pnpm start` runs the built Node server.

Set `HOST` and `PORT` if needed. The default local build uses root-relative routes; the Pages-specific base path is enabled with `SECATLAS_PAGES=true`.

## Docker

Install Docker with Compose, start the Docker daemon, and have Node.js and pnpm available to run the launcher.

```sh
pnpm docker:start                       # build, start, wait for health, and open browser
pnpm docker:start --no-open             # do not open a browser
SECATLAS_PORT=8080 pnpm docker:start    # use a different host port
pnpm docker:stop                        # stop the Compose service
```

The service binds to `127.0.0.1:4321` by default.

The first build downloads the Node image and project dependencies. The container runs the Node app and API; loading the alert panel causes the server to request the public CISA feed.

## Project structure

```text
src/
├── content/docs/
│   ├── default/        Default-locale documentation (/default/)
│   │   ├── security/   Foundations, cybersecurity and other security disciplines
│   │   │   ├── foundations/
│   │   │   ├── cybersecurity/
│   │   │   ├── governance/
│   │   │   ├── personnel/
│   │   │   ├── physical/
│   │   │   ├── ot-iot-supply-chain/
│   │   │   └── strategic/
│   │   ├── learning/   Learning overview, paths and hands-on labs
│   │   └── reference/  Glossary, risks and references
│   └── de/             German locale with the same content structure (/de/)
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

The sidebar arrays in `astro.config.mjs` define the curated page order. New pages are added
explicitly; navigation is not generated or alphabetized from directory contents.
Public URLs are independent of source paths: retain explicit locale-prefixed slugs when moving
pages. Legacy redirects in `public/` preserve query strings and fragments with JavaScript; without
JavaScript they forward to the destination page without guaranteeing the original fragment.

## Content quality and safety

Some content was drafted or improved with AI assistance. It may be inaccurate, outdated, or unverified. The project does **not** claim comprehensive fact-checking.

Human review and corrections are important, but not every page has been reviewed.

Verify security-critical guidance against current primary sources and your organization's requirements. This material does not replace professional security assessments or policy.

Pages without review metadata show **"No human review recorded."**

A review badge records a named human reviewer and date for that page's written guidance. It is not a guarantee of current correctness and does not cover live alerts, linked sites, or later shared-component changes.

Localized versions are reviewed separately.

A successful build or automated link check does not establish that a claim is correct, current, or supported by its source.

Do not publish credentials, tokens, private company documents, or other sensitive information in issues or pull requests.

## Project status

SecAtlas is an independent, open-source cybersecurity knowledge platform in active development.

It is an evolving foundation rather than a comprehensive or finished cybersecurity reference. Its scope, content, learning features, and technical capabilities are expected to expand over time.

The project welcomes contributions, corrections, research, and ideas from people with different backgrounds and levels of cybersecurity experience.

## Contributing

Community contributions and corrections are welcome.

Participants are expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md). Report vulnerabilities privately using GitHub's [private vulnerability reporting form](https://github.com/raynd/sec-atlas/security/advisories/new); see the [security policy](SECURITY.md) for details. A private channel for conduct concerns is still being configured and is separate; do not post sensitive conduct reports publicly.

Use [GitHub Issues](https://github.com/raynd/sec-atlas/issues) to report incorrect or outdated information, broken links, or non-sensitive technical problems, and to suggest topics, improvements, or additional language support.

Code and documentation pull requests are welcome.

1. Open an issue for a substantial change or choose an existing issue.
2. Make a focused change and support security claims with authoritative primary sources.
3. Keep localized content aligned by slug and update `astro.config.mjs` when adding a sidebar page.
4. Run the existing checks and describe your sources and verification in the pull request.

```sh
pnpm lint
pnpm test
pnpm build
```

Use Conventional Commit messages such as `feat: add a topic` or `fix: correct a link`. A
breaking change uses `!`, for example `feat!: change the public route structure`. Release Please
opens a SemVer release pull request on `main`; merging it creates a GitHub release and tag without
publishing an npm package. Before version 1.0.0, features increment the minor version and fixes
increment the patch version; breaking changes also increment the minor version. Repository Actions
settings must allow workflows to create pull requests for Release Please to open its release PR.

The PR workflow also validates a Pages build and generated links.

### Human review metadata

To add a human-review badge, a human must review the entire page's written security guidance against appropriate primary sources and record their name or agreed public identifier and actual review date.

Add the metadata to the page's YAML frontmatter, between the `---` markers at the top of its `.mdoc` file:

```yaml
---
title: "Example page"
description: "Example description"
review:
  reviewer: "Reviewer name"
  date: "2026-01-15"
---
```

Review each localized page separately and add its metadata to that page's frontmatter. Do not add this for AI drafting or automated checks.

Remove the metadata when changing page content unless a human reviews the updated page and records the new date.

## License and acknowledgements

SecAtlas is released under the [MIT License](LICENSE).

The project uses the frameworks linked above and draws on primary resources from:

- [OWASP](https://owasp.org/) (Open Worldwide Application Security Project)
- [MITRE](https://www.mitre.org/) (The MITRE Corporation)
- [NIST](https://www.nist.gov/) (National Institute of Standards and Technology)
- [CISA](https://www.cisa.gov/) (Cybersecurity and Infrastructure Security Agency)
- [ENISA](https://www.enisa.europa.eu/) (European Union Agency for Cybersecurity)
- [BSI](https://www.bsi.bund.de/) (Bundesamt für Sicherheit in der Informationstechnik)
- [MDN Web Docs](https://developer.mozilla.org/) (Mozilla Developer Network)
- [IETF RFCs](https://www.rfc-editor.org/) (Internet Engineering Task Force Requests for Comments)

References do not imply endorsement or affiliation.

Bundled third-party skills retain their own licenses:

- [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) ([Apache-2.0](.agents/skills/modern-web-guidance/LICENSE))
- [find-skills](https://github.com/vercel-labs/skills) ([MIT](.agents/skills/find-skills/LICENSE))
- [accessibility-engineering](https://github.com/addyosmani/agent-skills) ([MIT](.agents/skills/accessibility-engineering/LICENSE))
