import { lstatSync, readFileSync, readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { validRuleKey } from '#@/shared/business-rules.ts'
import { readMarkdown } from '#@/shared/frontmatter.ts'
import type { BusinessRule } from '#@/shared/business-rules.ts'

export function readRule(source: string, folder: string): BusinessRule {
  if (!validRuleKey(folder)) throw new Error('业务规则路径无效：' + folder)
  try {
    const { fields, body } = readMarkdown(source)
    const { title } = fields
    if (
      typeof title !== 'string' ||
      !title.trim() ||
      /[\r\n]/.test(title) ||
      !body
    )
      throw new Error('请填写业务规则标题和正文')
    return { title: title.trim(), body }
  } catch (error) {
    throw new Error(
      `docs/rules/${folder}.md 业务规则无效，${(error as Error).message}`,
      { cause: error },
    )
  }
}
export function loadRule(root: string, key: string) {
  if (!validRuleKey(key)) throw new Error('业务规则路径无效：' + key)
  const [group, id] = key.split('/')
  const dir = join(root, 'docs/rules')
  const file = join(dir, group, id + '.md')
  if (
    ![join(root, 'docs'), dir, join(dir, group)].every((path) =>
      lstatSync(path, { throwIfNoEntry: false })?.isDirectory(),
    ) ||
    !lstatSync(file, { throwIfNoEntry: false })?.isFile() ||
    !readdirSync(dir).includes(group) ||
    !readdirSync(join(dir, group)).includes(id + '.md')
  )
    throw new Error('业务规则不存在或路径无效：' + key)
  return readRule(readFileSync(file, 'utf8'), key)
}

export function checkLibrary(root: string, errors: string[]) {
  const dir = join(root, 'docs/rules')
  const keys = new Set<string>()
  const info = lstatSync(dir, { throwIfNoEntry: false })
  if (!info) return keys
  if (!info.isDirectory() || !lstatSync(join(root, 'docs')).isDirectory())
    throw new Error('请使用真实规则目录。')
  for (const entry of readdirSync(dir, {
    recursive: true,
    withFileTypes: true,
  })) {
    const file = join(entry.parentPath, entry.name)
    const path = relative(dir, file).split(sep).join('/')
    if (entry.isSymbolicLink()) {
      errors.push('业务规则不支持符号链接：' + path)
      continue
    }
    if (!entry.isFile() || !path.endsWith('.md') || path === 'index.md')
      continue
    const key = path.slice(0, -3)
    try {
      readRule(readFileSync(file, 'utf8'), key)
      keys.add(key)
    } catch (e) {
      errors.push(String(e))
    }
  }
  return keys
}
