import { readRuleKeys } from '#@/shared/business-rules.ts'
import { loadRule } from '#@/cases/rules.ts'
import { mkdirSync, rmdirSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import minimist from 'minimist'
import { resolveTarget } from '#@/config/test-target.ts'
import { markdown } from '#@/shared/frontmatter.ts'
import { readPlatforms, type Platform } from '#@/shared/case-frontmatter.ts'
import { casesDir, directoryFormat, checkCases } from '#@/cases/catalog.ts'

function createCase(
  directory: string,
  title: string,
  env: string | undefined,
  platforms: Platform[],
  rules: string[],
) {
  for (const key of rules) loadRule(process.cwd(), key)
  const environment =
    env === undefined ? undefined : resolveTarget(env).environment
  const folder = join(casesDir, directory)
  mkdirSync(folder, { recursive: true })
  const lock = join(folder, '.case-id-lock')
  try {
    mkdirSync(lock)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST') {
      throw new Error('当前目录的用例编号正在分配，请稍后重试。', {
        cause: error,
      })
    }
    throw error
  }

  try {
    const { errors, nextId } = checkCases(directory)
    if (errors.length) throw new Error(errors.join('\n'))

    const [stage, category] = directory.split('/')
    const createdAt = new Intl.DateTimeFormat('sv-SE', {
      dateStyle: 'short',
      timeZone: 'Asia/Shanghai',
    }).format(new Date())
    const file = join(folder, `${nextId}.md`)
    writeFileSync(
      file,
      markdown(
        {
          title,
          summary: '',
          platforms,
          ...(rules.length ? { rules } : {}),
          category: stage === 'regression' ? category : 'tasks',
          tags: [],
          createdAt,
          ...(environment ? { environments: [environment] } : {}),
        },
        `## 测试目标

待填写：说明要验证的业务行为。

## 前置条件

待填写：说明起始页面、权限和数据状态。

## 测试数据

- 数据名称：待填写

## 操作步骤

1. 待填写：说明操作对象、输入值和动作。

## 预期结果

1. 待填写：写出对应步骤可核对的结果。

## 取证要点

待填写：标明取证步骤及需要保留的关键状态。

## 数据清理

待填写：说明如何清理本次测试数据或恢复初始状态。
`,
      ),
      { flag: 'wx' },
    )
    console.log(`已创建 ${relative(process.cwd(), file)}`)
  } finally {
    rmdirSync(lock)
  }
}

function run() {
  const args = minimist(process.argv.slice(2), {
    unknown: (arg) => {
      if (arg.startsWith('-')) throw new Error('未知选项：' + arg)
      return true
    },
    string: ['_', 'env', 'platform', 'rule'],
  })
  const [directory, title] = args._

  if (
    args._.length !== 2 ||
    typeof directory !== 'string' ||
    !directoryFormat.test(directory) ||
    typeof title !== 'string' ||
    !title.trim() ||
    /[\r\n]/.test(title)
  ) {
    throw new Error(
      '用法：node new.mjs <jira/Jira编号 或 regression/业务功能/子功能> "<用例标题>" [--platform pc|mb] [--rule 分组/RULE-0001]',
    )
  }

  if (args.env !== undefined && (typeof args.env !== 'string' || !args.env))
    throw new Error('请用 --env 指定一个环境')
  const selected = args.platform ?? 'pc'
  createCase(
    directory,
    title.trim(),
    args.env,
    readPlatforms(Array.isArray(selected) ? selected : [selected]),
    readRuleKeys([args.rule ?? []].flat()),
  )
}

run()
