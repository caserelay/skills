# CaseRelay Skills

English · [简体中文](README.zh.md)

Turn code changes or existing notes into test checklists, draft Markdown cases from requirements, and run browser acceptance tests. Install each Skill independently.

| Skill | Use it to |
| --- | --- |
| [cr-code-to-checklist](skills/cr-code-to-checklist/SKILL.md) | Turn a Git diff or feature into a Markdown attachment for CaseRelay’s AI case generator. |
| [cr-text-to-checklist](skills/cr-text-to-checklist/SKILL.md) | Format existing notes as a Markdown attachment without reading code or adding scenarios. |
| [cr-prd-to-test-cases](skills/cr-prd-to-test-cases/SKILL.md) | Create or update acceptance and regression cases from Jira, a PRD or pasted requirements. |
| [cr-run-case](skills/cr-run-case/SKILL.md) | Plan a run, check business rules, collect step evidence and resume interrupted runs. |

## Install

Use Node.js 24.24.0 or later. Run the command in your project root and select your agent.

```bash
npx skills add caserelay/skills
```

Add `--skill <name>` to select one Skill, or `-g` to install globally. For live browser tests, install [Ego Lite](https://lite.ego.app/) and its `ego-browser` Skill. Planning works without a browser.

## Usage

### Format existing notes

Install this Skill when you already have the requirements or test notes.

```bash
npx skills add caserelay/skills --skill cr-text-to-checklist
```

```text
$cr-text-to-checklist Format the DEMO-1234 test notes from our conversation as a CaseRelay attachment.
```

The agent returns just the `.md` file, ready to attach. You can also use the [blank template](skills/cr-text-to-checklist/assets/test-checklist.md).

### Prepare an attachment from code

Run this command in the application repository. This Skill needs no CaseRelay project setup.

```bash
npx skills add caserelay/skills --skill cr-code-to-checklist
```

Ask your agent to review the changes.

```text
$cr-code-to-checklist Review the current branch against origin/main for DEMO-1234. Focus on saving and cancelling edits.
```

In the [CaseRelay plugin](https://github.com/caserelay/dsh-plugin-caserelay), open **Generate cases → Add attachments** and select [DEMO-1234-test-checklist.md](skills/cr-code-to-checklist/references/DEMO-1234-test-checklist.md). The file can supply the entire brief. An empty acceptance form can pick up a unique `Jira:` line. For regression, select a module and feature.

### Write and run cases

Try these prompts with the [Hub](https://github.com/caserelay/hub) sample data.

```text
cr-prd-to-test-cases Draft PC cases for DEMO-1234. Pressing Escape while editing must restore the original title.
cr-run-case JJSTD-12345 --env ft --platform pc
```

Cases can reference shared rules by path, for example `rules: [tasks/RULE-0001]` points to `docs/rules/tasks/RULE-0001.md`. Each group has its own sequence. Repeat `--rule group/RULE-0001` on `new.mjs` to save defaults or on `run.mjs plan` and `start` to add rules for one run. Resuming uses the saved snapshot.

Cases live under `docs/cases/`. The runner reads `config/env/` and optional rules in `docs/rules/`. It saves local progress under `.case-runs/` and reports under `docs/reports/env/<environment>/`. Multi-case runs also produce a batch summary. See the [report guide](skills/cr-run-case/references/report-format.md) for optional Midscene replay.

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

`changelogen` bumps the version in `package.json`, updates `CHANGELOG.md`, creates a release commit and an annotated Git tag such as `v1.0.1`, then pushes both to the remote. Users install the Skills directly from GitHub. This command skips npm publication and GitHub Releases.

[MIT](LICENSE)
