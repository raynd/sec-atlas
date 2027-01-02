# SKIS Phase 2 — Target Architecture and Migration Plan

> **Historical baseline.** This plan guided the Phase 2 migration, which has
> since been executed. For the post-implementation state and remaining gaps see
> [`phase-3-post-implementation-review.md`](./phase-3-post-implementation-review.md).

Status: design approved for execution in stages. Supersedes nothing; builds on
`phase-1-content-audit.md`.

## 1. Guiding decisions

1. **Routes are sacred.** All existing slugs are preserved. Sidebar groups may
   be reorganized freely (slugs are explicit frontmatter, URLs are unaffected).
   New pages get new slugs; no renames, therefore no redirects needed.
2. **One canonical owner per subject.** Other apps link, never duplicate.
   Ownership map in §4.
3. **Section template, not article template.** The Introduction / Quick Dive /
   Cheat Sheet / Security Checklist quartet applies to *major sections*
   (Level B). Individual topics (Level C) keep the existing deep-dive article
   structure. No per-topic cheat sheets unless independently useful.
4. **Existing components only.** Article types are expressed through sidebar
   labels, page descriptions, and existing markdoc patterns
   (`key-takeaway`, `checklist-card`, `definition-card`, `terminology-card`,
   `best-practice`, `example-card`, `related-concepts`, boxes). No new Astro
   components unless a real need emerges.
5. **Bilingual from the start.** No page ships in en without de; `inventory.mjs`
   enforces this at build time anyway.
6. **Honest completeness.** Pages that cannot be written to standard are not
   created. Gaps are tracked in §8, not faked.

## 2. Target cybersecurity information architecture

Hierarchy: Knowledge platform → Security domain → Major discipline → Subject →
Topic. Slugs in parentheses; **(keep)** = existing page, **(new)** = to create.

### 01 Introduction and Orientation

- Cybersecurity introduction — `cybersecurity-domain/overview` (keep, expand)
- Quick Dive — `cybersecurity-domain/quick-dive` (new)
- Master Cheat Sheet — `cybersecurity-domain/cheat-sheet` (new)
- Security Checklist — `cybersecurity-domain/checklist` (new)
- Learning paths — portal `learning-paths/*` (keep, link)
- Glossary — portal `reference/glossary` (keep, link)

### 02 Fundamentals

- Overview — `cybersecurity-domain/fundamentals/overview` (keep, expand)
- CIA Triad — `fundamentals/cia-triad` (keep)
- Security Principles — `fundamentals/security-principles` (keep; covers
  defense in depth, least privilege, secure by design/default, zero trust as
  principles — do not split unless depth requires)
- Authentication and Authorization — `fundamentals/authentication-authorization` (new)
- Zero Trust and Security Boundaries — `fundamentals/zero-trust` (new)
- Attack Surface and Risk-Based Security — `fundamentals/attack-surface` (new)
- Threat Modeling — `fundamentals/threat-modeling` (keep)

### 03 Threats, Attacks and Adversarial Techniques

- Overview — `threats/overview` (new; ATT&CK-aligned lifecycle: initial
  access → execution → persistence → privilege escalation → lateral movement →
  exfiltration → evasion)
- Phishing — `fundamentals/phishing` (keep, expand; canonical owner)
- Social Engineering — `threats/social-engineering` (new)
- Malware and Ransomware — `threats/malware-ransomware` (new)
- Threat Actors — `fundamentals/threat-actors` (keep)
- Supply Chain Attacks — `threats/supply-chain-attacks` (new; cross-link OT app)
- Insider Threats — `threats/insider-threats` (new; cross-link personnel app)
- Attack Frameworks — `threats/attack-frameworks` (new; ATT&CK, Cyber Kill
  Chain, Diamond Model, Pyramid of Pain)

### 04 Threat Intelligence

- Overview — `threat-intelligence/overview` (new; lifecycle, IOCs, TTPs,
  sources, analysis; absorbs actor-classification content from
  `fundamentals/threat-actors` via links, not moves)

### 05 Defense and Prevention

- Overview — `defense/overview` (new; preventive/detective/corrective controls,
  hardening, attack-surface reduction, baselines, configuration security,
  security validation; links to vuln management in DevSecOps)

### 06 Application Security (umbrella)

- Overview — `application-security/overview` (new; secure design, requirements,
  app threat modeling, OWASP Top 10:2025, ASVS, secure coding, testing)
- Frontend Security (existing group, re-nested under umbrella in sidebar only)
  - Section intro — `frontend/overview` (new)
  - Quick Dive — `frontend/quick-dive` (new)
  - Cheat Sheet — `frontend/cheat-sheet` (new)
  - Security Checklist — `frontend/checklist` (new)
  - Browser Security Model — `frontend/browser-security-model` (new; SOP,
    origins, process model)
  - XSS, CSRF & cookies, CSP & headers, CORS, tokens & storage, dependency
    supply chain, prototype pollution, clickjacking, XS-Leaks, reverse
    tabnabbing, SVG — all (keep)
  - Testing — `frontend/testing` (new)
- Backend and API Security (existing group, re-nested)
  - Section intro — `backend/overview` (new)
  - Quick Dive — `backend/quick-dive` (new)
  - Cheat Sheet — `backend/cheat-sheet` (new)
  - Security Checklist — `backend/checklist` (new)
  - API Security Fundamentals — `backend/api-security` (new; REST, GraphQL,
    BOLA/BFLA, rate limiting, API abuse)
  - Injection, access control, authentication & sessions, SSRF, files &
    deserialization, secrets & cryptography — all (keep)
  - Testing — `backend/testing` (new)

### 07 DevSecOps and Software Supply Chain

- Section intro — `devsecops/overview` (new)
- Quick Dive — `devsecops/quick-dive` (new)
- Cheat Sheet — `devsecops/cheat-sheet` (new)
- Security Checklist — `devsecops/checklist` (new)
- Secure SDLC — `devsecops/secure-sdlc` (keep)
- Vulnerability Management — `devsecops/vulnerability-management` (keep)
- SAST/DAST/SCA — `devsecops/application-security-testing` (new)
- CI/CD and Build Pipeline Security — `devsecops/cicd-security` (new)
- Container Security — `devsecops/container-security` (new)
- SBOM and Artifact Integrity — `devsecops/sbom-and-artifact-integrity` (new)
- Incident Response — `devsecops/incident-response` (keep; canonical home
  moves conceptually to SecOps §10 — see ownership map)

### 08 Network Security

- Section intro — `network/overview` (new)
- Quick Dive — `network/quick-dive` (new)
- Cheat Sheet — `network/cheat-sheet` (new)
- Security Checklist — `network/checklist` (new)
- Fundamentals, attacks, defense — (keep)
- Segmentation and Firewalls — `network/segmentation-and-firewalls` (new)
- DNS and TLS Security — `network/dns-and-tls` (new)
- Wireless Security — `network/wireless-security` (new)
- Subdomain Takeover — (keep, expand)

### 09 Cloud and Infrastructure Security

- Section intro — `technical-security/cloud-security` (keep, expand into
  section; shared responsibility, IAM, network, storage, configuration,
  workload, Kubernetes, IaC, serverless, backup/recovery)
- Quick Dive — `technical-security/cloud-quick-dive` (new)
- Cheat Sheet — `technical-security/cloud-cheat-sheet` (new)
- Security Checklist — `technical-security/cloud-checklist` (new)
- Endpoint Security — `technical-security/endpoint-security` (keep)

### 10 Identity, Data and Cryptographic Security

- Overview — `identity/overview` (new; IAM, authn protocols, MFA, passkeys,
  SSO, OAuth 2.0 vs OIDC vs SAML, PAM, PKI)
- Cryptographic Fundamentals — `identity/cryptography` (new; symmetric,
  asymmetric, hashing, signatures, key management — links to
  `backend/secrets-and-cryptography` for implementation)
- Data Protection — `identity/data-protection` (new; classification, DLP,
  privacy engineering)

### 11 AI and LLM Security (existing area, template applied)

- Overview — `ai-security/overview` (keep)
- Quick Dive — `ai-security/quick-dive` (new)
- Cheat Sheet — `ai-security/cheat-sheet` (new)
- Security Checklist — `ai-security/checklist` (new)
- All 14 existing pages (keep)

### 12 AI Agent and Agentic System Security

- Section intro — `ai-security/agents/overview` (new)
- Quick Dive — `ai-security/agents/quick-dive` (new)
- Cheat Sheet — `ai-security/agents/cheat-sheet` (new)
- Security Checklist — `ai-security/agents/checklist` (new)
- Agent Security, MCP Security — (keep)
- Excessive Agency and Agent Hijacking — `ai-security/agents/excessive-agency` (new)
- Tool Poisoning and Output Manipulation — `ai-security/agents/tool-security` (new)
- Memory and Context Security — `ai-security/agents/memory-security` (new)
- Human Approval and Oversight — `ai-security/agents/human-oversight` (new)
- Sandboxing and Isolation — `ai-security/agents/sandboxing` (new)
- Monitoring and Incident Response — `ai-security/agents/monitoring` (new)

### 13 AI Infrastructure and Harness Security

- Section intro — `ai-security/infrastructure/overview` (new; model serving,
  inference infrastructure, GPU/compute, runtime security, harness
  architecture, execution environments, egress controls, secret exposure,
  browser/computer use, plugin/connector security, MCP gateway, policy
  enforcement, audit logging, resource exhaustion, local LLM deployment)
- Quick Dive — `ai-security/infrastructure/quick-dive` (new)
- Cheat Sheet — `ai-security/infrastructure/cheat-sheet` (new)
- Existing `ai-security/infrastructure-and-operations` (keep; becomes the
  deep dive, slug preserved)

### 14 Security Operations and Incident Response

- Section intro — `security-operations/overview` (keep, expand; SOC, SIEM,
  SOAR, EDR/XDR, logging, detection engineering, threat hunting)
- Quick Dive — `security-operations/quick-dive` (new)
- Cheat Sheet — `security-operations/cheat-sheet` (new)
- Security Checklist — `security-operations/checklist` (new)
- Incident Response — `devsecops/incident-response` (keep; canonical IR home,
  linked from here)
- Errors, Logging and Monitoring — `backend/errors-logging-monitoring` (keep)
- Digital Forensics and Malware Analysis — `security-operations/forensics` (new)
- Security Metrics — `security-operations/metrics` (new)

### 15 Standards, Frameworks and References

- Overview — `references/overview` (new; NIST CSF 2.0, NIST SP 800, ISO
  27001/27002, CIS Controls, OWASP, MITRE ATT&CK/ATLAS, CVE/CWE/CVSS, CISA,
  ENISA, BSI, NIS2, CRA, GDPR security, AI Act — guidance vs. governance vs.
  legal distinction)
- AI Security References — `ai-security/references` (keep)
- Portal `reference/standards-and-regulations` stays as the cross-domain page.

## 3. Article type conventions

| Type | Slug suffix | Sidebar label | Description prefix |
|---|---|---|---|
| Introduction | (section overview) | `<Section>` or `Introduction` | "Understand what <section> is, why it matters…" |
| Quick Dive | `quick-dive` | `Quick Dive` | "Understand the essentials in 10–15 minutes." |
| Cheat Sheet | `cheat-sheet` | `Cheat Sheet` | "Practical quick reference." + `review:` date |
| Security Checklist | `checklist` | `Security Checklist` | "Verify your implementation, design or review." |
| Deep Dive | (topic slug) | topic name | existing convention |
| References | `references` | `References` | existing convention |

Section landing pages (the section overview) carry the three entry-point cards
(Introduction / Quick Dive / Cheat Sheet) as the first content block, per the
architectural recommendation, followed by the detailed topic navigation.
Implemented with existing patterns: a short lede + `related-concepts` or a
compact link list — no new component.

### Quick Dive structure (10–15 min)

1. What this section covers (2–3 sentences)
2. Essential terminology (`definition-card` / table)
3. Core principles (`key-takeaway` list)
4. Most relevant threats (table: threat → impact → primary defense)
5. Typical vulnerabilities and defensive measures
6. Common mistakes (`warning-box`)
7. Where to go next (links to cheat sheet, checklist, deep dives)

### Cheat Sheet structure (operational reference)

1. Purpose (1 sentence)
2. Core principles (compact list)
3. Critical controls (table)
4. Common threats / warning signs
5. Secure patterns (code/config snippets where useful)
6. Avoid these mistakes
7. Verification reminders
8. Related deep dives (links)
9. Authoritative references (with edition/date)

Carries `review: { reviewer, date }` frontmatter; cheat sheets are the pages
most likely to go stale.

### Security Checklist structure

Organized by lifecycle stage (Design / Development / Configuration /
Deployment / Operation / Monitoring / Testing / Response — only those that
apply). Every item actionable and verifiable ("Verify that…"), linked to deep
dives where explanation is needed. Uses `checklist-card` pattern or plain
task lists consistent with existing pages.

### Level C topic articles

Existing structure is the model (see `frontend/xss.mdoc`): related-concepts
block, TL;DR aside, explanation, attack patterns, examples, prevention,
testing, common mistakes, further reading. No changes required.

## 4. Cross-domain ownership map

| Subject | Canonical owner | Linked from |
|---|---|---|
| Phishing, social engineering | Cybersecurity `fundamentals/phishing`, `threats/social-engineering` | Personnel Security (awareness), portal |
| Employee awareness, insider threat program | Personnel Security | Cybersecurity `threats/insider-threats` links out |
| SQL/injection attacks | Cybersecurity `backend/injection` | Portal practice labs |
| Prompt injection | Cybersecurity `ai-security/applications/prompt-injection` | AI agent pages link |
| Agent hijacking, tool poisoning | Cybersecurity `ai-security/agents/*` | Governance (AI governance) links |
| NIST CSF, ISO 27001, NIS2, CRA | Governance (when built); portal `reference/standards-and-regulations` meanwhile | Cybersecurity `references/overview` links |
| ICS/SCADA, industrial protocols | OT, IoT and Supply Chains | Cybersecurity network/OT links |
| Physical intrusion, CPTED | Physical Security | OT, strategic links |
| Hybrid warfare | Strategic Security | — |
| Incident case studies | Incident Archive | Cybersecurity IR links to archive |
| Incident response *process* | Cybersecurity `devsecops/incident-response` (canonical) | SecOps overview, AI agents IR link |

Rule: main explanation lives once; other pages get a short contextual mention
plus a link. `inventory.mjs` already prevents language-switching links;
cross-app links are an established pattern.

## 5. Sidebar design (cybersecurity)

Three navigation purposes are served by one sidebar plus portal navigation:

- **Domain navigation**: the cybersecurity sidebar (§2 order).
- **Learning navigation**: portal learning paths + quick dives (quick dives
  are linked from section overviews and portal paths).
- **Reference navigation**: cheat sheets, checklists, references — placed
  immediately after each section's intro in the sidebar (first three entries
  of every section group), plus portal reference group.

Sidebar group order: Introduction → Fundamentals → Threats → Threat
Intelligence → Defense → Application Security (Frontend, Backend/API) →
DevSecOps → Network → Cloud/Infrastructure → Identity/Data/Crypto → AI/LLM
(AI Agents, AI Infrastructure) → SecOps/IR → Standards/References.

Each section group: Overview, Quick Dive, Cheat Sheet, Security Checklist,
then topics. Collapsed by default except the top level (existing `group()`
convention).

## 6. Migration plan (staged)

Each stage is independently shippable: content + sidebar + tests green +
build green. No stage leaves the repo broken.

- **Stage 1 — Template pilot: Frontend Security.** Create `frontend/overview`,
  `frontend/quick-dive`, `frontend/cheat-sheet`, `frontend/checklist`,
  `frontend/browser-security-model`, `frontend/testing` (en+de). Re-nest
  sidebar under Application Security umbrella. Proves the template end-to-end.
- **Stage 2 — Backend/API + Network sections.** Same quartet + API security
  fundamentals + testing; network segmentation/DNS-TLS/wireless.
- **Stage 3 — AI sections.** AI/LLM quartet; AI agents section (intro, quick
  dive, cheat sheet, checklist + 6 new topic pages); AI infrastructure
  section.
- **Stage 4 — DevSecOps + SecOps + Cloud + Identity + Fundamentals/Threats
  expansion.** Remaining quartets and new topic pages.
- **Stage 5 — References + cybersecurity intro expansion** (quick dive, cheat
  sheet, checklist at app level).
- **Stage 6 — Other applications.** Governance first (richest target), then
  OT/IoT, Physical, Personnel, Strategic; each gets intro/quick dive/cheat
  sheet/checklist + fundamentals appropriate to the discipline.
- **Stage 7 — Portal integration.** Learning paths for new sections (AI, AI
  agents, SecOps), quick-access chips, cross-domain discovery; remove
  redundant entries.
- **Stage 8 — QA sweep.** Full validation, link check, parity check,
  terminology consistency pass, review dates on all cheat sheets.

## 7. Bilingual conventions

- German is a professional translation, not literal; established terminology
  (Zugriffskontrolle, Authentifizierung, Autorisierung, Bedrohungsmodellierung,
  Angriffsfläche, Schwachstellenmanagement, Vorfallreaktion,
  Lieferkettensicherheit). English terms retained where standard in German
  professional usage (Quick Dive, Cheat Sheet, Security Checklist kept as
  loanwords in sidebar labels — consistent with existing "Security heads-up"
  precedent; confirm with owner if German labels preferred).
- Equivalent structure, depth and linking in both locales; cheat sheets and
  checklists translated in full.
- Terminology additions go to portal glossary when a new term is introduced.

## 8. Known gaps and risks

1. Volume: §2 implies ~90 new pages × 2 locales. Staged delivery is mandatory;
   §6 order optimizes for template proof first.
2. `devsecops/incident-response` slug stays (route preservation) even though IR
   conceptually belongs to SecOps — documented in ownership map instead of
   moving.
3. AI infrastructure section reuses existing
   `ai-security/infrastructure-and-operations` as deep dive; new section pages
   live under `ai-security/infrastructure/`.
4. Cheat-sheet staleness: `review` frontmatter adopted for cheat sheets only;
   no automated expiry check exists yet (candidate future test).
5. Non-cybersecurity apps need real subject-matter content, not just template
   pages; Stage 6 must not produce placeholder articles.
