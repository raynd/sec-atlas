# SKIS Phase 3 — Post-Implementation Review

Generated: 2027-01-02. Scope: full repository audit after the Phase 2 migration
and the portal landing-page work (`4459b67`). Builds on the two historical
baselines: `phase-1-content-audit.md` and `phase-2-architecture-and-migration.md`.

This review verified actual repository state against the planning docs, fixed
technical-accuracy defects found during the audit, added the CWE Top 25:2026
edition bilingually, and records what remains open as a prioritized remediation
plan. No content was generated for its own sake.

## 1. Inventory (verified, not copied from planning docs)

| App | Pages (en+de) | Notes |
|---|---|---|
| portal | 80 | Intro, learning, references; gained `risks/cwe-top-25-2026` |
| cybersecurity | 244 | The only substantive domain app |
| governance | 14 | Splash + overview |
| physical-security | 14 | Splash + overview |
| personnel-security | 14 | Splash + overview |
| ot-iot-supply-chain | 16 | Splash + overview + IoT page |
| strategic-security | 12 | Splash + hybrid-warfare page |
| incident-archive | 30 | Data-driven from `src/data/incidents.mjs` |
| **Total** | **424** | **212 per locale; en/de parity exact** |

The Phase 1 doc counted 226 pages; the delta is the executed Phase 2 migration
plus the portal landing work plus this review's two new CWE pages. All numbers
here come from `packages/content-tools/inventory.mjs` at audit time.

## 2. Section coverage matrix (cybersecurity, en)

The Phase 2 plan defined a Level-B section template: Overview / Quick Dive /
Cheat Sheet / Security Checklist ("OQCK quartet"). Actual state:

| Section | Overview | Quick Dive | Cheat Sheet | Checklist | Deep dives | Verdict |
|---|---|---|---|---|---|---|
| ai-security | ✔ | ✔ | ✔ | ✔ | 8+ | Complete |
| backend | ✔ | ✔ | ✔ | ✔ | 8 | Complete |
| cloud | ✔ | ✔ | ✔ | ✔ | – | Complete |
| devsecops | ✔ | ✔ | ✔ | ✔ | 4 | Complete |
| frontend | ✔ | ✔ | ✔ | ✔ | 12 | Complete |
| network | ✔ | ✔ | ✔ | ✔ | 7 | Complete |
| operations | ✔ | ✔ | ✔ | ✔ | 5 | Complete |
| threat-landscape | ✔ | – | – | – | 7 | Overview + deep dives only |
| fundamentals | ✔ | – | – | – | 6 | Overview + deep dives only |
| identity | ✔ | – | – | – | 2 | Overview + deep dives only |
| secure-development | – | – | – | – | 1 (`secure-sdlc.mdoc`) | **No overview; orphan page** |
| application-security | ✔ | – | – | – | – | Overview only |
| defense | ✔ | – | – | – | – | Overview only |
| endpoint | ✔ | – | – | – | – | Overview only |
| technical | ✔ | – | – | – | – | Overview only |
| threat-intelligence | ✔ | – | – | – | – | Overview only |
| references | ✔ | – | – | – | – | Overview only |

Seven sections fully implement the template. The remaining sections are either
deliberately thin (overview-only stubs awaiting content) or, in the case of
`secure-development`, structurally incomplete (a lone deep-dive with no
overview to anchor it).

## 3. Findings and dispositions

### Fixed in this review

| # | Severity | Finding | Disposition |
|---|---|---|---|
| F1 | High | Frontend cheat sheet CSP policy was presented as a complete policy but was a fragment (`default-src` missing, `strict-dynamic` unexplained, no Report-Only rollout guidance). | Labeled as fragment; added `default-src 'none'` baseline, `strict-dynamic` host-allowlist implications, `Content-Security-Policy-Report-Only` rollout bullet. EN+DE. |
| F2 | Medium | HSTS note omitted the `includeSubDomains` caveat (forces HTTPS on every subdomain — a real operational hazard). | Note added. EN+DE. |
| F3 | High | Network cheat sheet made absolute claims ("Ports that must never face the internet", "expect only 80/443") that are wrong for legitimate mail/VPN/branch topologies and discourage phased rollout. | De-absolutized: "high-risk ports to keep closed", default-deny framed as target posture with phased guidance, VPN/ZTNA path for genuinely-exposed services, "expect only the ports you deliberately expose … anything else is a finding". EN+DE. |
| F4 | High | AI-agent cheat sheet told readers to log everything but said nothing about the privacy/integrity consequences (prompts and tool results carry PII and secrets). | New "Logging and data protection" section: minimization, redaction-before-write, retention, access control, log integrity (append-only, outside sandbox), telemetry-vs-content separation. New common mistake added. EN+DE. |
| F5 | High | No CWE Top 25:2026 page existed; all navigation pointed at the 2025 edition as current. | New bilingual page `risks/cwe-top-25-2026` with the full verified 2026 ranking (81,550-CVE dataset, Oct 2025–Sep 2026; published 2026-12-15), methodology change (exploit-aware formula), family analysis, MITRE attribution. 2025 pages kept, labeled historical, linked forward. Sidebar lists 2026 first. |
| F6 | Medium | Six deep-dive pages carried year-labeled 2025 ranking claims with no 2026 context (injection, ssrf, access-control, files-and-deserialization, xss, csrf-and-cookies). | Each claim updated to state both editions where relevant, e.g. CWE-78 #9→#2, CWE-918 #22→#13, CWE-862 #4→#10, CWE-352 dropped out of 2026 (with the CVE-frequency caveat, not a importance judgment). EN+DE. |
| F7 | Medium | DevSecOps cheat sheet claimed CWE-1104 is "in" the CWE Top 25. Verified against the official 2025 list: it is not. | Claim corrected in EN+DE: 1104 is a supply-chain risk but not a Top 25 member. |
| F8 | Low | Navigation/reference links (quick-reference, learning overview, risks overview, OWASP Top 10 page, vulnerability-databases, glossary, references overview) pointed at the 2025 edition as the current one. | Repointed to the 2026 edition; glossary XSS entry now says "#1 in 2025 and 2026". EN+DE. |

### Verified accurate — no change needed

- **CWE Top 25:2025 page**: full 25-rank table, scores, KEV counts and rank
  changes checked against MITRE's official 2025 list. Accurate. Kept as the
  historical edition.
- **OWASP Top 10 page**: current (2025 edition, ASVS 5.0.0 references). Accurate.
- **2025 ranking claims in deep dives**: historically valid as written
  (year-labeled); contextualized rather than rewritten (F6).
- **Score comparability**: 2026 scores are *not* comparable to 2025 (formula
  changed; 2025 #1 scored 60.38 under the old formula). The new page states
  this explicitly so no reader cross-compares scores across editions.

### Open findings — not fixed here, deliberately

| # | Severity | Finding | Recommendation |
|---|---|---|---|
| O1 | ~~High~~ **Resolved** | **Review-metadata integrity.** 30 pages (20 cybersecurity, 10 across the five stub apps) carried identical `review:` blocks — `reviewer: Andreas Kuthe`, `date: "2027-01-01"` — stamped by bulk "template" commits onto AI-generated content. A review stamp asserts a human read the page; there was no evidence these pages were actually reviewed. | **Resolved 2027-01-02 by owner decision:** all 30 `review:` blocks removed. Re-add per page only when a page is genuinely reviewed. Going forward: no review stamps without a real read. |
| O2 | Medium | `secure-development` section has one orphan page (`secure-sdlc.mdoc`) and no overview; it is the only section without an overview, so sidebar navigation dead-ends. | Add `secure-development/overview.mdoc` (small, links to secure-sdlc + related devsecops pages), or fold the page into devsecops. Cheap fix, real navigation value. |
| O3 | Medium | Six overview-only sections (application-security, defense, endpoint, technical, threat-intelligence, references) and three deep-dive-only sections (threat-landscape, fundamentals, identity) lack the OQCK template. | Fill only where there is a real audience need. Priority order: threat-landscape (quartet), fundamentals (quartet), identity (quartet); the overview-only stubs stay stubs until their domain content is planned. Do **not** generate filler to complete the template. |
| O4 | Medium | Five stub apps (governance, physical-security, personnel-security, ot-iot-supply-chain, strategic-security) remain splash+overview. Phase 2's ownership map says other apps link, never duplicate — so expansion means *new* subject matter, not porting cybersecurity content. | Plan each app's first real section before writing anything; cross-link from cybersecurity where a topic overlaps. |
| O5 | Low | Standards-freshness review targets: `owasp-api-top-10`, `owasp-llm-top-10`, `standards-and-regulations` pages were not re-verified against their sources in this pass (the Top 10 page was). | Schedule a source-check pass; OWASP editions move (API Top 10 is still 2023; LLM Top 10 is v2). |
| O6 | Low | `sidebar.order` frontmatter is parsed but unused by the sidebar renderer; `sidebar.label` feeds breadcrumbs only. | Either honor `order` in the renderer or drop the field to avoid false expectations. |

## 4. Validation results (actual, at time of writing)

| Command | Result |
|---|---|
| `pnpm typecheck` | **0 errors, 0 warnings** (76 files) |
| `pnpm lint` | **clean** (142 files; 1 pre-existing biome config-migration info, unrelated to content) |
| `pnpm test` | **49/49 pass** (content-integrity suite: sidebar↔file parity, locale parity, link resolution, review schema) |
| `pnpm build` | **success** — 8 apps, 447 HTML files; links, assets, search and sitemaps verified |
| `test:app portal` | **pass** — 80 localized pages |
| `test:app cybersecurity` | **pass** — 244 localized pages |

The integrity suite is the load-bearing check for this review: it enforces that
every slug-bearing page is in the sidebar, that every sidebar slug exists in
both locales with identical source paths, and that internal links stay within
locale and registered apps. The new CWE 2026 pages and all link repointing
passed it.

## 5. CWE Top 25:2026 — data provenance

- Source: MITRE CWE Top 25, 2026 edition, published 2026-12-15.
- Dataset: 81,550 CVEs, Oct 2025–Sep 2026.
- Methodology change: exploit-aware scoring
  `(frequency + 1) × (severity + 1) × (exploit + 1) × 100 / 8`; KEV presence
  feeds the exploit term. Scores are not comparable to the 2025 edition.
- Attribution: CWE is a trademark of The MITRE Corporation; the Top 25 is
  sponsored by DHS/CISA and managed by HSSEDI. Attribution appears on both
  locale pages.
- Headline movements verified: CWE-78 #9→#2 (leads on KEV), CWE-918 #22→#13,
  CWE-862 #4→#10, CWE-693 #88→#23 (largest rise), CWE-352 out of the list.

## 6. Remediation plan (prioritized)

1. ~~**O1 — review metadata**~~ **Done 2027-01-02** (blocks removed by owner decision).
2. **O2 — secure-development overview** (small, fixes a navigation dead-end).
3. **O5 — standards-freshness pass** on API/LLM Top 10 and standards pages.
4. **O3 — targeted quartet completion** for threat-landscape, fundamentals,
   identity — only with real content plans, no filler.
5. **O4 — stub-app expansion plans** per app, cross-linked to cybersecurity.
6. **O6 — sidebar.order** honor-or-drop decision.

## 7. What this review deliberately did not do

- No mass article generation to populate sidebars or complete templates.
- No invented reviewers, citations or review dates.
- No review stamps added; the 30 bulk-stamped `review:` blocks were removed
  after the owner decision (O1), not silently rewritten.
- No slug changes; the 2025 CWE page keeps its route and is labeled historical.