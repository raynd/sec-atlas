# Contributing to SecAtlas

Start with the [Code of Conduct](CODE_OF_CONDUCT.md). Use the [private reporting process](SECURITY.md)
for suspected vulnerabilities, not an issue or a public pull request. For a factual correction,
include the page URL, language, proposed wording and primary source. Discuss substantial changes
in an [issue](https://github.com/raynd/sec-atlas/issues) before starting work.

## Edit an article

1. Find the [owning application](docs/architecture.md#applications-and-routes). Edit the matching
   files under `apps/<id>/src/content/docs/default/` and `de/`. Preserve explicit slugs:
   a public URL need not match the source path. For new pages, follow
   [adding an article](docs/architecture.md#adding-an-article), including the sidebar step.
2. Cite primary sources and date claims that can change. Distinguish requirements from
   recommendations and fictional examples. Use synthetic data, avoid confidential details
   and keep exercises within authorized settings.
3. Check both translations for equivalent meaning. Record `review.reviewer` and `review.date`
   only after a person has checked that language version against its sources. Use a public
   reviewer name with permission and a date in `YYYY-MM-DD` format. Remove stale review
   metadata if the guidance changes without a new review.
4. Identify the source, license and changes for material you reuse. Link rather than copy if
   rights are unclear. Don’t commit restricted assets, credentials or purchase records.
   For dependencies, skills or new assets, update the [notices](THIRD_PARTY_NOTICES.md)
   and follow the [inventory procedure](THIRD_PARTY_NOTICES.md#updating-the-inventory).

## Check your change

Follow the [setup instructions](README.md#run-locally) and run commands at the workspace root.
For example, to check the Cybersecurity source inventory and build that app:

```sh
pnpm test:app cybersecurity
pnpm build:app cybersecurity
```

`test:app` checks the content structure, not the unit tests. Use `pnpm test` for those.
For site changes, run `pnpm validate` in a POSIX shell. It runs `pnpm typecheck`, `pnpm lint`,
the tests, a standalone Node build and API check, then the full static build and Pages checks.
For repository-only prose changes, check links, anchors and any commands you change.
Don’t regenerate `docs/migration.json` for article edits; it records a historical baseline.

Inspect affected pages in English and German. Check links, diagrams, narrow screens, both
themes and keyboard navigation. Don’t describe a check as passed if you didn’t run it.

## Submit a pull request

Work on a branch and keep the change focused. Use a Conventional Commit title, for example
`docs: clarify the portal preview command`. The [PR workflow](.github/workflows/pull-request.yml)
checks the title with commitlint. Local Git hooks also check commit messages and run
lint-staged on matching files.

Explain the change, related issue, affected apps and languages, sources, checks and remaining
limitations. Flag any unresolved permissions for maintainers. Do not use an article’s
human-review field as a substitute for code review.
