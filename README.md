SecAtlas

SecAtlas is an independent, open-source guide to security and how its subdomains connect.

Read in English · Auf Deutsch lesen

Why SecAtlas exists

Imagine it’s Monday morning at a clinic. At 8:10, the pharmacist checks the status of a shipment of medicine. Delivered, the screen says. The shelf is empty.

“I left it at reception,” the driver tells her over the phone. “Just inside the blue doors.”

She knows those doors. The clinic moved out of that building six weeks ago.

The supplier’s system has the right address. The driver’s printed route sheet still has the old one. By nine, the driver has retrieved the shipment and brought it to the clinic. The pharmacist has one more question: Who signed for it over there?

At its heart, security is about something deeply human: the need to feel safe, protected, and able to trust the world around us.

In Abraham Maslow’s hierarchy of needs, safety is one of the fundamental human needs. Alongside the need for food, shelter, and other essentials, people need protection from harm, stability, and a degree of certainty about their environment. Without these foundations, it becomes difficult to focus on the things that allow individuals, communities, and organizations to develop and thrive.

Security helps create these conditions. But safety does not come from a single protective measure or technology. It emerges from the way people, physical environments, information, technology, processes, and responsibilities work together.

Protecting the ordering system is a cybersecurity task. Getting the medicine to the right person also depends on accurate records, clear responsibilities, and a way to verify the handoff. SecAtlas brings those parts of security together so you can understand their connections and spot gaps before people are left waiting.

What you can explore

* Security — Start with shared concepts such as threats, risk, and resilience. Compare security subdomains to see how physical, personnel, and information security overlap with IT security, operational technology (OT) security, and cybersecurity.
* Learning — Choose a path by role or available time. Use diagrams, worked examples, and hands-on exercises to apply cybersecurity principles to a system you know.
* References — Look up a term in the glossary, compare standards and regulations, or follow a topic back to its primary sources.

You can also explore how governance shapes responsibility, how connected devices depend on suppliers, and how hybrid threats can affect society.

Contributing · Code of Conduct · Technology · Local development · Deployment

Using SecAtlas responsibly

SecAtlas is educational. Some content is AI-assisted and may be inaccurate, incomplete, or outdated. Check guidance against current primary sources and your organization’s policies. Practice only in isolated labs or on systems you own or have explicit permission to test.

Articles show whether a human review has been recorded. A review covers the written guidance in that language at the stated date, not live alerts, external sites, or subsequent changes.

Contributing

Corrections, translations, worked examples, and code contributions are welcome. Open an issue to flag outdated information, report a broken link, or discuss a substantial change before starting. For a correction, include the page, language, and a source that supports the change.

1. Keep each pull request focused. Explain what changed, why, and how you checked it.
2. Cite primary sources for security claims. Distinguish requirements from recommendations and label illustrative examples.
3. Keep English and German articles aligned in meaning and relative path. Preserve existing public slugs and add new sidebar entries to astro.config.mjs.
4. Run pnpm lint, pnpm test, and pnpm build before submitting. The pull request workflow also checks the Pages build, links, and anchors.

Use Conventional Commits for commits and PR titles, for example docs: clarify risk assessment or fix: correct a broken link. Git hooks run Biome on staged code through lint-staged and validate commit messages with commitlint.

Human review metadata

Only record a review after a person has checked the entire localized article against appropriate primary sources. In the article’s frontmatter, use the reviewer’s agreed public name and actual review date. For example:

review:
  reviewer: "Example reviewer"
  date: "2026-01-15"

Review each language separately. Remove the metadata when the guidance changes unless a human reviews the revision and updates the record. AI assistance and automated checks do not count as human review.

Code of Conduct

The Code of Conduct applies to everyone in SecAtlas project spaces, including maintainers. Welcome questions, challenge ideas rather than people, distinguish evidence from speculation, and respect privacy. Never share credentials, personal data, or confidential material in issues or pull requests.

Conduct concerns: A private reporting channel is not yet available. Do not post sensitive complaints in public project spaces.

Security vulnerabilities: Use GitHub’s private vulnerability reporting form, not a public issue. See the security policy for what to include.

Technology

Component	Role
Astro and Starlight	Generate the documentation site, navigation, localized pages, and search index.
Markdoc and Mermaid	Provide reusable article components, diagrams, examples, and knowledge checks.
TypeScript, JavaScript, and native CSS	Support interactive features, the alert service, and light and dark themes.
Node.js and pnpm	Run the development tools, build, tests, and standalone server.
GitHub Actions, GitHub Pages, and Docker Compose	Automate checks and static publishing, or run the Node application locally.

Project structure

English articles live in src/content/docs/default/. German articles mirror the same structure under de/.

Directory in each language	Contents
security/	Introduction, domain overview, and guides under governance/, personnel/, physical/, ot-iot-supply-chain/, and strategic/
security/foundations/	Shared concepts, actors and motivations, threats and attacks, defense and resilience
security/cybersecurity/	Cybersecurity fundamentals, the CIA triad, design principles, threat landscape, technical guides, secure development, and operations
learning/	Learning paths and hands-on labs
reference/	Glossary, quick reference, standards, risk lists, and further reading

The sidebar is curated rather than generated from folders. Explicit locale-prefixed slugs keep public URLs independent of file locations. Shared interface text lives in src/content/i18n/, components in src/components/, and theme tokens in src/styles/tokens.css.

Local development

Use Git, Node.js 26, and the pnpm version pinned in package.json (11.25.0). If you manage pnpm with Corepack, install Corepack separately on Node.js 26.

git clone https://github.com/raynd/sec-atlas.git
cd sec-atlas
pnpm install --frozen-lockfile
pnpm astro dev --background

Open http://localhost:4321/. Use pnpm astro dev status, pnpm astro dev logs, and pnpm astro dev stop to manage the development server.

pnpm lint     # Check code with Biome
pnpm test     # Run the test suite
pnpm build    # Build the site and standalone server
pnpm start    # Run the built Node application

Use pnpm preview instead of pnpm start to preview the build. Set HOST and PORT to change where the standalone server listens.

Docker

With Docker Compose installed and Docker running, choose one start command:

pnpm docker:start                       # Build, wait for health, and open the browser
pnpm docker:start --no-open             # Start without opening the browser
SECATLAS_PORT=8080 pnpm docker:start    # Choose a different host port

The container serves the Node application and API at http://127.0.0.1:4321 by default. Stop it with pnpm docker:stop.

Hosting and deployment

The public site runs on GitHub Pages. The Pages workflow runs on pushes to main, on an hourly schedule, or manually. It tests and builds the site, prepares the alert snapshot, validates generated links and the sitemap, and deploys dist/client/.

Use SECATLAS_PAGES=true pnpm build to build for the /sec-atlas/ base path. The default Node build serves from /. Neither GitHub Pages nor the standalone server applies public/_headers; configure response headers at the hosting layer or reverse proxy.

CISA Known Exploited Vulnerabilities (KEV)

The homepage shows up to five recent additions to CISA’s KEV catalog, ordered by date added. This is not a severity ranking or an assessment of your exposure.

* GitHub Pages serves a static snapshot, not a live feed. If a refresh fails, the workflow can reuse a validated snapshot marked stale. Without a usable snapshot, the documentation remains available and the panel reports that alerts are unavailable.
* Standalone Node and Docker serve /api/security-alerts. The server needs outbound HTTPS access to CISA. It caches results for one hour. If a refresh fails, it waits five minutes before retrying and can serve cached data marked as stale until it reaches 24 hours old. Without usable data, the API returns HTTP 503.

Releases

Release Please uses Conventional Commits to open a release PR against main. Before 1.0, fixes increment the patch version, while features and breaking changes increment the minor version. Mark breaking changes with !, for example feat!: change public routes.

Merging a release PR updates the changelog and creates a GitHub release and tag without publishing an npm package.

License and acknowledgements

SecAtlas is released under the MIT License. Thanks to the contributors who improve the guides, translations, and software.

Bundled third-party skills retain their own licenses: Modern Web Guidance, find-skills, and accessibility-engineering.