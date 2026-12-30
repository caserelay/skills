# CaseRelay Skills

[English](README.md) · 简体中文

从代码变更或已有材料整理提测清单，根据需求编写 Markdown 用例，用 Agent 操作浏览器完成验收。每个 Skill 都可独立安装。

| Skill | 用途 |
| --- | --- |
| [cr-code-to-checklist](skills/cr-code-to-checklist/SKILL.md) | 从代码改动或指定功能提取测试要点，生成供 CaseRelay 插件上传的 Markdown 附件 |
| [cr-text-to-checklist](skills/cr-text-to-checklist/SKILL.md) | 将已有需求或对话中的测试要点排成 Markdown 附件，不读代码、不补写场景 |
| [cr-prd-to-test-cases](skills/cr-prd-to-test-cases/SKILL.md) | 根据 Jira、PRD 或粘贴的需求编写和补全验收、回归用例 |
| [cr-run-case](skills/cr-run-case/SKILL.md) | 预览计划、核对业务规则、逐步验收取证、分批执行和断点续跑 |

## 安装方式

需要 Node.js ≥ 24.24.0。在业务项目根目录运行以下命令，按提示选择 Agent。

```bash
npx skills add caserelay/skills
```

追加 `--skill <名称>` 可单独安装，追加 `-g` 可全局安装。实际操作浏览器还需要 [Ego Lite](https://lite.ego.app/) 和 `ego-browser`，只预览计划时无需浏览器。

## 使用示例

### 整理已有清单

已有需求说明或测试要点时，单独安装格式整理工具。

```bash
npx skills add caserelay/skills --skill cr-text-to-checklist
```

```text
$cr-text-to-checklist 把刚才讨论的 DEMO-1234 测试要点整理成提测附件。
```

只交付可直接上传的 `.md` 文件。也可以直接使用[空白模板](skills/cr-text-to-checklist/assets/test-checklist.md)。

### 从代码生成附件

开发人员在业务代码仓库根目录安装，无需初始化 CaseRelay 项目。

```bash
npx skills add caserelay/skills --skill cr-code-to-checklist
```

在 Agent 中指定需求和变更范围。

```text
$cr-code-to-checklist 为 DEMO-1234 整理当前分支相对 origin/main 的改动，重点检查编辑时的保存和取消。
```

在 [CaseRelay 插件](https://github.com/caserelay/dsh-plugin-caserelay)的「AI 生成用例 → 添加附件」中选择生成的 [DEMO-1234-test-checklist.md](skills/cr-code-to-checklist/references/DEMO-1234-test-checklist.md)，正文可留空。空白的需求验收表单可根据唯一的 `Jira:` 行预填编号。稳定回归需选择业务模块和子功能。

### 编写与执行用例

使用 [Hub](https://github.com/caserelay/hub) 示例时，可在对话框中输入以下指令。

```text
cr-prd-to-test-cases 为 DEMO-1234 编写 PC 用例。编辑待办标题时按 Escape，应退出编辑并保留原标题。
cr-run-case JJSTD-12345 --env ft --platform pc
```

规则按组编号。用例中的 `rules: [tasks/RULE-0001]` 引用 `docs/rules/tasks/RULE-0001.md`。在 `new.mjs` 中传 `--rule 分组/RULE-0001` 设置默认规则，在 `run.mjs plan` 和 `start` 中传入同一参数只追加到本次执行。支持多次指定，续跑使用原快照。

用例保存在 `docs/cases/`。执行时读取 `config/env/` 和可选的 `docs/rules/` 业务规则。进度保存在本地 `.case-runs/`，报告写入 `docs/reports/env/<环境>/`。多条用例额外生成批次汇总。可选的 Midscene 回放见[报告说明](skills/cr-run-case/references/report-format.md)。

## 本地开发

在本仓库使用 pnpm ≥ 12。

```bash
pnpm install
pnpm lint     # 检查代码与格式
pnpm format   # 通过 eslint-plugin-format 修复格式
pnpm build    # 使用 tsdown 打包
pnpm check    # 检查代码和类型、构建并运行单测
npx skills add . --list
```

修改 `src/` 后，用 `pnpm build` 更新 `skills/*/scripts/` 中的分发脚本。将脚本和源码一起提交，确保用户单独安装任一 Skill 后即可使用。

## 版本发布

将源码和最新的分发脚本一起提交到 `main`，确认工作区干净后执行以下命令。

```bash
pnpm release
```

`changelogen` 更新 `package.json` 中的版本号和 `CHANGELOG.md`，创建发布提交和带注释的 Git 标签（如 `v1.0.1`），再将两者推送到远程仓库。用户直接从 GitHub 安装 Skills。该命令不会发布到 npm，也不会创建 GitHub Release。

[MIT](LICENSE)
