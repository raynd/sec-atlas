# SecAtlas third-party notices

Use this document with the [package inventory](docs/dependencies.md) and the original
notices in the distribution you received. The inventory is keyed to [pnpm-lock.yaml](pnpm-lock.yaml),
not the ranges in `package.json`. It includes development tools and optional packages for
other platforms. Presence in the lockfile is **not** evidence that a package runs in a browser.

## Scope of the project license

The [MIT License](LICENSE), copyright (c) 2026 SecAtlas contributors, is the canonical
license for original SecAtlas software and its associated software documentation. Keep that
notice and permission text with copies or substantial portions. It does not replace the
licenses below or establish ownership of everything in the repository.

| Material | What is established | Decision still needed |
| --- | --- | --- |
| Apps and workspace code | The seven apps and `@secatlas/config`, `@secatlas/content-tools` and `@secatlas/ui` are local workspace projects, not separately downloaded packages. | Check any imported material against its own terms. |
| Educational articles, translations, exercises and sample code | There is no separate collection-wide grant identifying which material is original or licensed for reuse. Links and citations are not permissions. | Maintainers must establish provenance, contributor rights and intended reuse terms for each category, including adaptations, before offering a blanket license. |
| Diagrams, illustrations, visual design, name and marks | Mermaid renders the diagrams; its software license does not license their subject matter. No separate artwork or trademark grant was found. | Confirm authorship and terms for the diagram sources, blueprints, logo and favicon, and publish a branding policy. Do not assume permission to imply endorsement. |
| External software, data, skills and fonts | The terms supplied by their respective authors apply. | Check the exact version, modifications and delivery method. MonoLisa needs separate confirmation. |

## What ships

| Distribution | Where to find the notices |
| --- | --- |
| Source checkout | This file, [dependency inventory](docs/dependencies.md), [project license](LICENSE) and the individual skill licenses below. A frozen install adds the original package files. |
| Static app | At the app’s output root: `bundled-licenses.json` (Vite’s package records and available license texts), `third-party-notices.txt` (project license, this document and supplemental texts), `ibm-plex-sans-OFL.txt` and `fira-code-OFL.txt`. Retain all four. |
| GitHub Pages | [Composition](scripts/compose-pages.py) preserves those files at `dist/pages/` for the portal and `dist/pages/<id>/` for each domain. For example, `/sec-atlas/cybersecurity/third-party-notices.txt`. |
| Standalone Node | The seven public mounts are under `dist/client/`; `dist/server/bundled-licenses.json` describes the server bundle. Keep the server records and installed runtime dependencies with their notices. |
| Docker | The [runtime stage](Dockerfile) copies `dist`, `package.json` and the build’s **entire root `node_modules`**, not a production-only install. Even tools that never execute in production can be redistributed this way. See [container considerations](#automation-and-containers). |

The [shared config](packages/config/site.mjs) enables Vite’s license output. The
[supplemental writer](packages/config/notices.mjs) includes texts that single-license
discovery misses, including generated search and code assets and secondary notices. The
JSON reflects bundled modules, **not** every generated file, dependency of a prebuilt
binary or third-party right in an article. Paths in the distributed text refer to the
[source repository](https://github.com/raynd/sec-atlas).

## Software

The [versioned index](docs/dependencies.md) lists direct and transitive packages, their
roles, sources, license identifiers, available copyright credits and notice locations.
Each package’s own `package.json` and license files take precedence over summaries here.

| Use | Components |
| --- | --- |
| Pages and layout | Astro and Starlight prerender pages and supply browser code, styles and controls. `@astrojs/node` serves the optional standalone portal, not Pages. |
| Authoring and rendering | `@astrojs/markdoc`, `@astrojs/starlight-markdoc` and Markdoc process articles. Expressive Code generates code panels and copy controls; Shiki highlights code. `astro-mermaid` integrates Mermaid, which renders diagrams in the browser. Pagefind builds indexes and ships JavaScript, WebAssembly and search UI. |
| Build and inventory | Vite, Rolldown, Astro’s compiler, Sharp, libvips, `yaml`, Fontsource and `fontkitten` participate in builds, asset processing or source checks. Fontsource supplies the actual WOFF2 files. |
| Development | Astro Check, TypeScript, Biome, commitlint and its Conventional Commits configuration, Husky and lint-staged support checks and local hooks. |

### Redistribution points

- **MIT, ISC, BSD and similar notices:** retain the applicable copyright, permission,
  conditions and disclaimer texts, including binary-distribution and non-endorsement
  clauses where present. `AND` means concurrent terms; `OR` identifies alternatives,
  not an automatic choice made by this inventory.
- **Apache-2.0:** provide the license, preserve relevant notices, identify changed files
  and carry forward applicable `NOTICE` attributions. Look for additional files even in
  permissively licensed packages, including TypeScript, Biome/Rome, Vite and Rolldown.
- **Mermaid 12.4.1** (MIT, copyright (c) 2014–2022 Knut Sveidqvist) includes code derived
  from [Pele](https://github.com/obsidianmd/pele) (MIT, copyright (c) 2026 kepano).
  Preserve `mermaid/THIRD_PARTY_NOTICES` and `es-toolkit/NOTICE` (including Lodash
  credits). [DOMPurify 3.5.1](https://github.com/cure53/DOMPurify/tree/3.5.1)
  (copyright Cure53 and other contributors) offers
  MPL-2.0 or Apache-2.0; retain the applicable text and meet the selected terms.
- **elkjs 0.12.2:** the package declares `EPL-2.0 OR GPL-3.0-or-later` and includes
  `LICENSE.md` (EPL-2.0). The [corresponding upstream source](https://github.com/kieler/elkjs/tree/0.12.2)
  is available under the Eclipse Public License 2.0. Preserve this source-availability
  statement. For changes or repackaging, supply the applicable source and notices for
  the version actually distributed; a link to an unmodified upstream is not enough for changes.
- **Pagefind 1.6.0:** `pagefind/LICENSE/` contains the Pagefind and Microsoft
  `vscode-ripgrep` notices. `@pagefind/default-ui` declares MIT but has no standalone
  license text in its package. See also the [project license, copyright 2022 Pagefind](https://github.com/Pagefind/pagefind/blob/v1.6.0/LICENSE).
  Expressive Code’s generated controls use the shared MIT text, copyright (c) 2023 Tibor Schiemann.
- **Evidence gaps:** `khroma@2.1.0` omits the manifest identifier but its `license`
  file states MIT. `piccolore@0.1.3` declares ISC; neither the installed package nor the
  [upstream tree](https://github.com/delucis/piccolore) supplied a separate notice.
  Obtain the authoritative copyright and permission text before independently redistributing
  the server bundle. A metadata-only entry is not a substitute for missing license text.

### Packages with separate upstream evidence

Some native packages contain a binary and a manifest but no license file. The following
source notices supplement the version records. Check that they apply to the exact binary
before redistribution; a project-level credit does not identify every bundled component.

| Package family | Source notices and credits |
| --- | --- |
| `@astrojs/compiler-binding-*` 0.6.0 | [MIT, 2026 Astro contributors](https://github.com/withastro/compiler-rs/blob/ae89f86d9f97190b2796761ecf2b75aca599cea9/LICENSE) |
| `@bruits/satteri-*` | MIT, 2026 Bruits: [0.10.5](https://github.com/bruits/satteri/blob/b3d38e1e341c809b20b76a655e9b1601d11bd1f0/LICENSE) and [0.11.7](https://github.com/bruits/satteri/blob/7d1297b7e4551a1c5124fa07bd2d1d05f66236e6/LICENSE) |
| `@rolldown/binding-*` 1.4.0 | [MIT, 2024–present VoidZero Inc. & Contributors](https://github.com/rolldown/rolldown/blob/v1.4.0/LICENSE); retain Rolldown’s `THIRD-PARTY-LICENSE` |
| `@biomejs/cli-*` 2.6.11 | See `@biomejs/biome`’s `LICENSE-MIT`, `LICENSE-APACHE` and `ROME-LICENSE-MIT`, including Biome Developers and Contributors and Rome Tools, Inc. and affiliates |
| `@napi-rs/wasm-runtime` | MIT, 2020–present LongYinan and 2018 GitHub: [1.2.7](https://github.com/napi-rs/napi-rs/blob/a9362f80ff9bc65f011e7a487c27ab5a104ea194/LICENSE) and [1.3.0](https://github.com/napi-rs/napi-rs/blob/63bda3a4f1ed662e52dc6cef614985ac5fa4ad1a/LICENSE) |
| `@vscode/l10n` and `boolbase` | Project references: [MIT, Microsoft Corporation](https://github.com/microsoft/vscode-l10n/blob/main/LICENSE) and [ISC, 2014–2015 Felix Boehm](https://github.com/fb55/boolbase/blob/master/LICENSE). Confirm the applicable revision for redistribution. |

`process-ancestry` declares MIT without a bundled license text. The `node-mock-http`
MIT text has a blank copyright line. Confirm the missing notices with the respective
publishers before redistributing those packages; do not substitute the npm author field.

## Fonts

| Family and source | Fontsource package | Copyright from package `LICENSE` | Distributed notice |
| --- | --- | --- | --- |
| [IBM Plex Sans](https://github.com/IBM/plex), upright and italic Latin WOFF2 | `@fontsource-variable/ibm-plex-sans@5.3.1` | Copyright 2019 IBM Corp. All rights reserved. | `ibm-plex-sans-OFL.txt` |
| [Fira Code](https://github.com/tonsky/FiraCode), upright Latin WOFF2 | `@fontsource-variable/fira-code@5.3.1` | Copyright 2014-2020 The Fira Code Project Authors | `fira-code-OFL.txt` |

Both are **SIL Open Font License 1.1** (`OFL-1.1`). Keep the copyright and OFL with the
font software. Do not sell the fonts by themselves. Preserve the OFL for redistributed
font software and observe any Reserved Font Name restrictions when modifying it. The OFL
does not license the articles set in these fonts.

The [shared head](packages/ui/components/Head.astro) preloads upright Plex. The
`secatlas:font-licenses` integration in [site.mjs](packages/config/site.mjs) copies each
installed Fontsource `LICENSE` at `astro:build:done`. The [Pages checker](scripts/check-pages-build.py)
checks both files in **every** mount and checks local font URLs and the preload. This
validates build output, not ownership or entitlement.

### MonoLisa

MonoLisa is commercial. No font, commercial agreement or transferable rights are supplied
by SecAtlas. The owner’s purchase does not establish the permitted uses for contributors,
forks, hosts or recipients. Consult the [vendor](https://www.monolisa.dev/license) and
the actual agreement privately; the latter was not available for this audit.

| Use | Boundary |
| --- | --- |
| Installed desktop font | A licensed reader’s browser can select an installed family. The default build does not serve that file. |
| Local development or build | `SECATLAS_MONOLISA=true` enables **web embedding** of private upright and italic WOFF2 files. Even a local server can deliver them to another client. Verify permission first. |
| Deployed website | Obtain an appropriate webfont license covering the site, domains, hosting and method of delivery before enabling embedding. Desktop use is not enough. |
| File redistribution | Do not commit, attach, sublicense or share the files on the strength of a desktop or web license alone. Confirm separate redistribution rights. |
| Images and artifacts | Docker excludes the private input directory. That does not protect files already emitted into build results, archives, caches or other images. Keep the flag off and rebuild from clean inputs. |

The maintainer must confirm each intended use with the vendor before opting in. Never
publish license keys, purchase details, private agreements or font binaries as notices.
See [the exact input paths and checks](docs/architecture.md#optional-monolisa).

## Agent skills and documentation

These are separate development resources, not application content. The three upstream
revisions are pinned in [skills-lock.json](skills-lock.json). The tracked files matched
the corresponding upstream blobs at audit time. No separate upstream `NOTICE` was found
in these revisions. The local `.github/skills/` instructions are distinct from these bundles.

| Bundle | Source and credit | Terms |
| --- | --- | --- |
| `find-skills` | [Vercel Labs, 589a555](https://github.com/vercel-labs/skills/tree/589a5553fa12fdb489a2b551c3a289f4db7ad4c4/skills/find-skills), copyright (c) 2026 Vercel, Inc. | [MIT](.agents/skills/find-skills/LICENSE); keep the notice with the skill. |
| `accessibility-engineering` | [Addy Osmani, 57d90c8](https://github.com/addyosmani/agent-skills/tree/57d90c8b288b6d87787e6451f24af6e095ef4488/skills/accessibility-engineering), copyright (c) 2025 Addy Osmani | [MIT](.agents/skills/accessibility-engineering/LICENSE); includes the checklist and audit script. |
| `modern-web-guidance` | [GoogleChrome / Modern Web Guidance contributors, f86bda7](https://github.com/GoogleChrome/modern-web-guidance/tree/f86bda736bdb4cf7391e097b74adb0c2c8b700d0/skills/modern-web-guidance) | [Apache-2.0](.agents/skills/modern-web-guidance/LICENSE) for software. The 217 bundled guides have separate terms below. The Apache appendix is a template, not a copyright credit. |

**Modern Web Guidance**: the [pinned upstream licensing statement](https://github.com/GoogleChrome/modern-web-guidance/blob/f86bda736bdb4cf7391e097b74adb0c2c8b700d0/README.md#license)
identifies documentation and [guide content](.agents/skills/modern-web-guidance/guides/)
as [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Portions derive from
[MDN Web Docs](https://developer.mozilla.org/) by Mozilla Contributors and specifications
from [W3C](https://www.w3.org/), [WHATWG](https://whatwg.org/) and [IETF](https://www.ietf.org/).
Retain credit, source and license links, and identify changes. Preserve the Apache license
and applicable notices for software; mark modified files. Tools a skill may fetch on
invocation are not vendored by the skill or covered by its license.

The [Code of Conduct](CODE_OF_CONDUCT.md#attribution) credits Contributor Covenant 2.1
and describes the changes. Its reference license is the one at that revision, not a
license inferred from the current website’s source code.

## Data, examples and graphics

- **CISA Known Exploited Vulnerabilities catalog:** the portal displays up to five
  records, via a [filtered feed](apps/portal/src/lib/security-alerts.ts) or dated
  `security-alerts.json` snapshot. The [KEV data license](https://github.com/cisagov/kev-data/blob/main/LICENSE)
  is CC0-1.0. This does not cover linked third-party sites, authorize use of the CISA
  logo or DHS seal, or imply endorsement.
- **OWASP:** the bilingual risk guides summarize, reorganize and explain categories
  with localized examples. [Top 10:2025](https://owasp.org/Top10/2025/) is © 2021–2025
  OWASP Top 10 Team, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
  The OWASP [API Security Top 10 (2023)](https://github.com/OWASP/API-Security/blob/master/LICENSE)
  and [Top 10 for LLM Applications (2025)](https://github.com/OWASP/www-project-top-10-for-large-language-model-applications)
  projects specify [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
  Retain credits, source and license links and identify changes. Maintainers must review
  which passages constitute adaptations and apply the relevant ShareAlike terms to those
  adaptations, rather than treating the entire collection as MIT.
- **CWE:** the portal’s [2025 Top 25](https://cwe.mitre.org/top25/archive/2025/2025_cwe_top25.html)
  guide presents the ranking, scores and identifiers with localized explanations.
  Preserve the MITRE designation and [CWE Terms of Use](https://cwe.mitre.org/about/termsofuse.html)
  with copies. The license notice follows.

> Copyright (c) 2006-2025, The MITRE Corporation. CWE and the CWE logo are trademarks of The MITRE Corporation.
>
> CWE™ is free to use by any organization or individual for any research, development, and/or commercial purposes, per these CWE Terms of Use. Accordingly, The MITRE Corporation hereby grants you a non-exclusive, royalty-free license to use CWE for research, development, and commercial purposes. Any copy you make for such purposes is authorized on the condition that you reproduce MITRE’s copyright designation and this license in any such copy. CWE is a trademark of The MITRE Corporation. Please contact cwe@mitre.org if you require further clarification on this issue.

The four tracked SVG files are identical copies of the SecAtlas shield in the portal and
shared UI. [Blueprint](packages/ui/components/Blueprint.astro) draws inline SVG. No separate
raster illustration collection, third-party template directory or downloaded icon pack was
found. Shared components render [Starlight’s built-in icons](https://starlight.astro.build/reference/icons/).
Starlight is MIT, copyright (c) 2023 Astro contributors. Its package does not document
the origin of every individual glyph. Check artwork provenance before extracting or
redistributing icons as a set. Its optional file-tree artwork credits
[Seti UI](https://github.com/jesseweed/seti-ui/) via `seti-icons` (MIT, copyright (c) 2014
Jesse Weed); the current guides do not use the file-tree component.

Mermaid fences and example snippets live in the articles. A code sample mentioning a
library is not evidence that the library is installed. The repository does not record a
complete per-example chain of authorship. Verify copied examples, translations and diagrams
against their sources before reuse; standards and linked publications are not relicensed here.

## Automation and containers

The [Pages](.github/workflows/pages.yml), [pull request](.github/workflows/pull-request.yml)
and [release](.github/workflows/release-please.yml) workflows pin action revisions. These
are CI tools, not part of the website. Their respective source notices are:

- MIT, GitHub, Inc. and contributors (2018): [checkout v7](https://github.com/actions/checkout/blob/3d3c42e5aac5ba805825da76410c181273ba90b1/LICENSE),
  [setup-node v6](https://github.com/actions/setup-node/blob/8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce/LICENSE)
  and [cache v5](https://github.com/actions/cache/blob/caa296126883cff596d87d8935842f9db880ef25/LICENSE).
- MIT, GitHub, Inc.: [configure-pages v6](https://github.com/actions/configure-pages/blob/45bfe0192ca1faeb007ade9deae92b16b8254a0d/LICENSE)
  and [deploy-pages v5](https://github.com/actions/deploy-pages/blob/368f82528645a54fb793d4d04e342629a3f51346/LICENSE)
  (2021), [upload-pages-artifact v5](https://github.com/actions/upload-pages-artifact/blob/fc324d3547104276b827a68afc52ff2a11cc49c9/LICENSE) (2022).
- MIT, © 2020 Hoàng Văn Khải: [pnpm/action-setup v6](https://github.com/pnpm/action-setup/blob/73e46992e05b19abd31f2f3c20e0e7370d762115/LICENSE.md).
  Apache-2.0: [Release Please Action v4](https://github.com/googleapis/release-please-action/blob/5c625bfb5d1ff62eadeeb3772007f7f66fdcf071/LICENSE).

Build tooling outside the lockfile includes [pnpm 11.25.0](https://github.com/pnpm/pnpm/blob/v11.25.0/LICENSE)
(MIT, Rico Sta. Cruz, Zoltan Kochan and contributors), [Corepack 0.36.0](https://github.com/nodejs/corepack/blob/v0.36.0/LICENSE.md)
(MIT, Corepack contributors) in the Docker build stage and [Python 3](https://docs.python.org/3/license.html)
(PSF and included notices). The runtime includes [Node.js 26](https://github.com/nodejs/node/blob/v26.x/LICENSE)
(MIT, Node.js contributors, plus bundled notices) on Debian Bookworm slim.

The `node:26-bookworm-slim` tag is mutable. The [image recipe license](https://github.com/nodejs/docker-node/blob/main/LICENSE)
does not cover every layer. Before redistributing an image, record the image digest and
platform, inventory its installed packages, retain `/usr/share/doc/*/copyright` and review
source-provision requirements. In particular, check Sharp’s platform packages and
`@img/sharp-libvips-*` (`versions.json` and `README.md` → Licensing) for libvips, codecs
and other native libraries, including LGPL, patent and relinking conditions. Check MPL
source obligations for Lightning CSS. The npm index alone cannot clear a container.

## Updating the inventory

1. Install from the frozen lockfile. Leave MonoLisa disabled. Run `pnpm build:node`
   and then `pnpm build` to regenerate both distributions and their license records.
2. Run `node packages/content-tools/dependencies.mjs`. If a platform-specific package
   isn't installed, review its name and obtain permission before using `--registry` to
   request that exact version’s public npm metadata. The command never installs or runs it.
3. Review [the generated index](docs/dependencies.md), especially changed license expressions,
   missing texts, nested notices and new browser or server packages. Check original terms,
   update the supplemental writer where needed, then run `pnpm validate`. Its tests
   compare the inventory with the lockfile, so regenerate the index before running them.
4. For skill updates, compare [the pins](skills-lock.json), all bundled files and the
   upstream license, README and `NOTICE` at that revision. For content or asset changes,
   record provenance and adaptations separately; they are not in the npm graph.
