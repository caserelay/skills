import { readMarkdown } from '#@/shared/frontmatter.ts'
import type { BusinessRule } from '#@/shared/business-rules.ts'

export function readRule(source: string, folder: string): BusinessRule {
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
