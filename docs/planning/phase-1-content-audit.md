# SKIS Phase 1 — Content and Architecture Audit

> **Historical baseline (superseded).** This audit predates the Phase 2/3 work
> (2027-01). Page counts and findings below reflect the repository as it stood
> at that time; for the current state see
> [`phase-3-post-implementation-review.md`](./phase-3-post-implementation-review.md).

Generated: 2027-01-01. Scope: full repository inspection, no content modified.

## 1. Repository structure

Monorepo (pnpm workspaces): 8 apps + 3 shared packages.

| App | ID | Pages/locale | Content model |
|---|---|---|---|
| Portal | `portal` | 36 | Intro, learning paths, practice labs, references |
| Cybersecurity | `cybersecurity` | 51 | The only substantive domain app |
| Governance | `governance` | 2 | Splash + 1 overview page |
| Physical Security | `physical-security` | 2 | Splash + 1 overview page |
| Personnel Security | `personnel-security` | 2 | Splash + 1 overview page |
| OT, IoT and Supply Chains | `ot-iot-supply-chain` | 3 | Splash + overview + IoT page |
| Strategic Security | `strategic-security` | 2 | Splash + hybrid-warfare page |
| Incident Archive | `incident-archive` | 15 | Data-driven: `.mdoc` stubs render `IncidentArticle` from `src/data/incidents.mjs` |

Total: 226 pages (113 per locale). **Translation parity is exact**: every app has
identical en/de slug sets; no missing translations, no orphan pages.

Packages:

- `packages/config` — `site.mjs` (shared Astro/Starlight/Markdoc config factory,
  redirects, alerts integration), `sidebar.mjs` (`group()` helper).
- `packages/content-tools` — `collections.ts` (Starlight docs loader + review
  schema), `inventory.mjs` (build-time validation), `markdoc.mjs` (shared tag
  registry), `routes.mjs` (link resolution), `i18n/{en,de}.json` (27 UI keys).
- `packages/ui` — `navigation.mjs` (app registry, domains, topics, appUrl),
  `home-sections.mjs` (portal home data), `patterns.mjs` (markdoc panel
  patterns), components and styles.

## 2. Content conventions (verified)

- **Files**: `apps/<id>/src/content/docs/{en,de}/**/*.mdoc` (Markdoc).
- **Slugs are explicit frontmatter** (`slug: en/frontend/xss`); file paths are
  decoupled from public URLs. `inventory.mjs` enforces the locale prefix and
  rejects duplicate URLs.
- **Frontmatter**: `title`, `description` (both required, min length 1),
  optional `slug`, `sidebar.label`/`sidebar.order`, optional `review`
  (`{ reviewer, date }`, date must not be in the future).
- **Sidebar**: `apps/<id>/sidebar.mjs` exports an array of slugs and/or
  `group(label, { de }, items, collapsed)`. Every sidebar slug must resolve to
  a page in **both** locales with **identical source paths**. Every slugged page
  must appear in the sidebar (no hidden pages except via `template: splash`).
- **Links**: internal links are locale-absolute (`/cybersecurity/en/frontend/xss/`),
  rewritten at build time by `resolveLink()`; links may not switch language or
  leave registered apps. Cross-app links are allowed and used (e.g. portal
  learning paths link into cybersecurity canonical pages).
- **Markdoc panels**: shared patterns in `packages/ui/patterns.mjs` —
  `info-box`, `tip-box`, `warning-box`, `danger-box`, `success-box`, `note-box`,
  `key-takeaway`, `definition-card`, `terminology-card`, `best-practice`,
  `checklist-card`, `example-card`, `related-concepts`, plus app-specific tags
  (`security-alerts`, `incident-article`, `incident-archive`).
- **i18n**: UI strings live in `packages/content-tools/i18n/{en,de}.json`
  (alerts, graphics, home intro/caution, review labels, severity).
- **Validation**: `packages/content-tools/inventory.mjs` runs at build;
  `tests/*.test.mjs` (node:test) cover content integrity, navigation, sidebar
  behavior, incident archive, alerts, snapshots. CI runs typecheck, lint, test,
  build:node, check:node, build:all, compose, snapshot, check:pages.

## 3. Cybersecurity content baseline (51 pages/locale)

| Area | Slugs | Words (en) | Assessment |
|---|---|---|---|
| Intro | `cybersecurity-domain/overview` | 404 | Adequate orientation; no quick dive/cheat sheet |
| Fundamentals | `cybersecurity-domain/fundamentals/overview` (281), `fundamentals/cia-triad` (1095), `security-principles` (3002), `threat-modeling` (3209), `phishing` (255), `threat-actors` (2209) | — | Strong principles/threat-modeling; phishing thin; no dedicated pages for authn/authz, zero trust, defense in depth, attack surface |
| AI Security | 14 pages under `ai-security/` (346–645 words each) | ~6.5k | Best-developed area: overview, threat modeling, governance, prompt injection, RAG, output/privacy, agents, MCP, models, supply chain, infrastructure, verification, references |
| Frontend | 11 pages under `frontend/` (270–2905 words) | ~14.7k | Deep XSS/CSRF/CORS/CSP/tokens/dependency coverage; no section intro, quick dive, cheat sheet, checklist, browser model/SOP page, testing guide |
| Backend | 6 pages under `backend/` (1810–3342 words) | ~16.2k | Deep injection/authn/access-control/files/secrets/SSRF; no API-specific pages (REST/GraphQL/rate limiting/BOLA), no section template pages |
| Network | 4 pages under `network/` (262–3029 words) | ~8.7k | Fundamentals/attacks/defense solid; subdomain takeover thin; no segmentation/firewall/DNS/TLS/wireless/IDS pages, no template pages |
| DevSecOps | `devsecops/secure-sdlc` (2389), `vulnerability-management` (2650), `incident-response` (946) | ~6k | SDLC and vuln management solid; no SAST/DAST/SCA/IaC/container/CI-CD/SBOM/code-signing pages, no template pages |
| Operations | `security-operations/overview` (237), `backend/errors-logging-monitoring` (2624) | ~2.9k | Thin overview; no SIEM/SOAR/EDR/XDR/threat hunting/forensics/metrics pages |
| Technical domains | `technical-security/overview` (438), `cloud-security` (747), `endpoint-security` (713) | ~1.9k | Cloud/endpoint are single pages, not sections |
| Home | `index` (40, splash) | — | Renders security-alerts panel |

## 4. Other apps baseline

- **Portal**: strongest non-cybersecurity app. Introduction (5 pages),
  learning paths (8 + meta overview, 279–374 words each — link to canonical
  cybersecurity pages, do not duplicate), practice labs (10 interactive
  exercises), references (glossary 2896, quick-reference 2879, standards 3552,
  OWASP Top 10:2025 / API Top 10:2023 / LLM Top 10 2025-archived / CWE Top 25,
  vulnerability databases, learning resources, design system).
- **Governance / Physical / Personnel / Strategic**: splash + one 306–954 word
  overview page each. No fundamentals, no template pages.
- **OT/IoT/Supply Chain**: overview (219) + IoT/OT page (1261). No ICS/SCADA,
  protocol, product/firmware, or supply-chain-provenance pages.
- **Incident Archive**: 13 incidents + overview, fully data-driven
  (`incidents.mjs` with taxonomy, dates, filters). Template is consistent
  (overview, details, timeline, sources, related links, verification note).

## 5. Findings

### Strengths

1. Exact en/de parity everywhere; no placeholder translations.
2. Strong build-time validation (inventory, links, sidebar, locale discipline).
3. Canonical-content discipline already practiced: portal learning paths link
   into cybersecurity instead of duplicating.
4. Cybersecurity deep dives (XSS, injection, authn, CSP, threat modeling) are
   technically solid and current (OWASP Top 10:2025, CWE Top 25 2025).
5. Reusable markdoc pattern system exists — no new components needed for
   article-type panels.

### Gaps vs. the target architecture

1. **No section template**: no Quick Dive, Cheat Sheet, or Security Checklist
   pages exist anywhere; most sections lack an introduction page.
2. **Missing target sections** (cybersecurity): threats/attacks as a coherent
   section (ATT&CK-aligned lifecycle), threat intelligence, defense/prevention,
   application-security umbrella, identity/data/cryptographic security,
   standards/frameworks/references, AI agent security expansion, AI
   infrastructure/harness as a dedicated discipline, full SecOps/IR.
3. **Thin pages**: `fundamentals/phishing` (255), `frontend/clickjacking`
   (270), `frontend/xs-leaks` (286), `network/subdomain-takeover` (262),
   `security-operations/overview` (237), `cybersecurity-domain/fundamentals/overview`
   (281), all non-cybersecurity app overviews.
4. **Other apps are stubs** relative to the proposed structures (governance,
   physical, personnel, strategic, OT).
5. **No article-type metadata**: nothing distinguishes introduction/quick
   dive/cheat sheet/checklist in frontmatter or navigation labels today.
6. **Learning paths exist but are shallow** (279–374 words) and cover only
   8 subjects; no AI/agent paths, no beginner/intermediate/advanced tiers.

### Duplication / ownership observations

- Phishing currently lives in cybersecurity `fundamentals/` — correct owner per
  the ownership principle; personnel-security must link, not duplicate.
- Incident response appears in cybersecurity `devsecops/incident-response` and
  `security-operations/` — needs a single canonical home (SecOps) with links.
- Standards/regulations content lives in portal `reference/` — governance app
  should own framework guidance; portal keeps the cross-domain reference page.
- No content duplication detected between apps; cross-links are consistent.

### Technical constraints for the redesign

1. Every new sidebar entry requires a page in **both** locales with identical
   source paths (`inventory.mjs` hard failure otherwise).
2. Every slugged page must be in the sidebar; splash pages are the only
   exception.
3. Routes are slug-driven: sidebar reorganization is URL-safe as long as slugs
   do not change. Existing slugs must be preserved (bookmarks, cross-app links).
4. Internal links may not switch language; new pages need en+de simultaneously.
5. `review` frontmatter exists but is unused on current pages — available for
   cheat-sheet maintenance dates.
6. Biome enforces ascending specificity in CSS; native CSS only.

## 6. Route map summary

All 226 current routes are recorded in the generated inventory
(`slug`, `title`, `words`, links per page). Public URL pattern:
`/<app-base>/<locale>/<slug>/`. No redirects currently exist except the
base-locale dev redirect and app-mount redirects in `site.mjs`.
