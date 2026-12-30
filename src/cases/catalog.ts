import { checkLibrary } from './rules.ts'
import { readRuleKeys } from '#@/shared/business-rules.ts'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join, relative, sep } from 'node:path'
import { readCaseFrontmatter } from '#@/shared/case-frontmatter.ts'
import { readFrontmatter } from '#@/shared/frontmatter.ts'

const root = process.cwd()
export const casesDir = join(root, 'docs/cases')
export const directoryFormat =
  /^(?:jira\/[A-Z][A-Z0-9_]*-\d+|regression(?:\/[a-z0-9]+(?:-[a-z0-9]+)*){2})$/

export function checkCases(target?: string) {
  const errors: string[] = []
  const ruleKeys = checkLibrary(root, errors)
  let maxId = 0n

  const scanRoot = target ? join(casesDir, target) : casesDir
  const entries = !existsSync(scanRoot)
    ? []
    : readdirSync(scanRoot, {
        recursive: !target,
        withFileTypes: true,
      })
        .filter(
          (entry) =>
            entry.isFile() &&
            entry.name.endsWith('.md') &&
            entry.name !== 'index.md',
        )
        .map((entry) => join(entry.parentPath, entry.name))
        .filter((file) =>
          relative(casesDir, file)
            .split(sep)
            .every((part) => !part.startsWith('.')),
        )
        .sort()

  for (const file of entries) {
    const path = relative(root, file)
    const folder = relative(casesDir, dirname(file)).split(sep).join('/')
    if (!directoryFormat.test(folder))
      errors.push(path + '：用例目录格式错误。')
    const match = basename(file).match(/^CASE-(\d{4,})\.md$/)
    if (!match) {
      errors.push(`${path}：文件名应为 CASE-xxxx.md。`)
      continue
    }

    const number = BigInt(match[1])
    const id = `CASE-${number.toString().padStart(4, '0')}`
    if (number === 0n || match[0] !== `${id}.md`) {
      errors.push(`${path}：编号从 CASE-0001 起，按四位补零。`)
    }

    if (number > maxId) maxId = number

    try {
      const fields = readFrontmatter(readFileSync(file, 'utf8'))
      for (const key of readRuleKeys(fields.rules))
        if (!ruleKeys.has(key))
          errors.push(path + '：业务规则不存在或无效：' + key)
      readCaseFrontmatter(fields, [...folder.split('/'), id])
    } catch (error) {
      errors.push(path + '：' + String(error))
    }
  }

  const nextId = `CASE-${(maxId + 1n).toString().padStart(4, '0')}`
  return { errors, nextId, count: entries.length }
}
