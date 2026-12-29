# CaseRelay Skills

English · [简体中文](README.zh.md)

Write Markdown test cases from requirements and run browser acceptance tests in a CaseRelay project. Each Skill includes its own Node.js scripts and references.

| Skill | Use it to |
| --- | --- |
| [prd-to-test-cases](skills/prd-to-test-cases/SKILL.md) | Create or update acceptance and regression cases from Jira, a PRD or pasted requirements. |
| [run-case](skills/run-case/SKILL.md) | Plan a run, check business rules, collect step evidence and resume interrupted runs. |

## Install

Use Node.js 24.24.0 or later. Run the command in your project root and select your agent.

```bash
npx skills add caserelay/skills
```

Add `--skill prd-to-test-cases` or `--skill run-case` to select one Skill, or `-g` to install globally. For live browser tests, install [Ego Lite](https://lite.ego.app/) and its `ego-browser` Skill. Planning works without a browser.

## Usage

Open the project in your agent. Try these prompts with the [Hub](https://github.com/caserelay/hub) sample data.

```text
prd-to-test-cases Draft PC cases for DEMO-1234. Pressing Escape while editing must restore the original title.
run-case JJSTD-12345 --env ft --platform pc
```

Cases live under `docs/cases/`. The runner reads `config/env/` and optional rules in `docs/rules/`. It saves local progress under `.case-runs/` and reports under `docs/reports/env/<environment>/`. Multi-case runs also produce a batch summary. See the [report guide](skills/run-case/references/report-format.md) for optional Midscene replay.

## Development

Use pnpm 12 or later in this repository.

```bash
pnpm install
pnpm lint     # Check code and formatting
pnpm format   # Apply formatting with eslint-plugin-format
pnpm build    # Bundle with tsdown
pnpm check    # Lint, type-check, build and run unit tests
npx skills add . --list
```

Edit `src/` and run `pnpm build` to refresh the bundled scripts in `skills/*/scripts/`. Commit the bundles with the source so a single Skill works after installation.

## Release

Commit the source and updated bundles to `main`, then run the following command from a clean working tree.

```bash
pnpm release
```

After `pnpm check` passes, `changelogen` bumps the version in `package.json`, updates `CHANGELOG.md`, creates a release commit and an annotated Git tag such as `v1.0.1`, then pushes both to the remote. Users install the Skills directly from GitHub. This command skips npm publication and GitHub Releases.

[MIT](LICENSE)
