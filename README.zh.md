# CaseRelay Skills

[English](README.md) · 简体中文

根据需求编写 Markdown 测试用例，用 Agent 操作浏览器完成验收。两个 Skill 各自携带脚本和参考文档，可单独安装。

| Skill | 用途 |
| --- | --- |
| [prd-to-test-cases](skills/prd-to-test-cases/SKILL.md) | 根据 Jira、PRD 或粘贴的需求编写和补全验收、回归用例 |
| [run-case](skills/run-case/SKILL.md) | 预览计划、核对业务规则、逐步验收取证、分批执行和断点续跑 |

## 安装方式

需要 Node.js ≥ 24.24.0。在业务项目根目录运行以下命令，按提示选择 Agent。

```bash
npx skills add caserelay/skills
```

按需追加 `--skill prd-to-test-cases` 或 `--skill run-case` 单独安装，追加 `-g` 可全局安装。实际操作浏览器还需要 [Ego Lite](https://lite.ego.app/) 和 `ego-browser`，只预览计划时无需浏览器。

## 使用示例

在 Agent 中打开业务项目。使用 [Hub](https://github.com/caserelay/hub) 示例时，可在对话框中输入以下指令。

```text
prd-to-test-cases 为 DEMO-1234 编写 PC 用例。编辑待办标题时按 Escape，应退出编辑并保留原标题。
run-case JJSTD-12345 --env ft --platform pc
```

用例保存在 `docs/cases/`。执行时读取 `config/env/` 和可选的 `docs/rules/` 业务规则。进度保存在本地 `.case-runs/`，报告写入 `docs/reports/env/<环境>/`。多条用例额外生成批次汇总。可选的 Midscene 回放见[报告说明](skills/run-case/references/report-format.md)。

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

`pnpm check` 通过后，`changelogen` 更新 `package.json` 中的版本号和 `CHANGELOG.md`，创建发布提交和带注释的 Git 标签（如 `v1.0.1`），再将两者推送到远程仓库。用户直接从 GitHub 安装 Skills。该命令不会发布到 npm，也不会创建 GitHub Release。

[MIT](LICENSE)
