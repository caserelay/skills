import { parse, stringify } from 'yaml'

export function readMarkdown(source: string) {
  const header =
    /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(source)
  if (!header) throw new Error('缺少有效的 YAML Frontmatter')
  const data = parse(header[1])
  if (!data || typeof data !== 'object' || Array.isArray(data))
    throw new Error('缺少有效的 YAML Frontmatter')
  return {
    fields: data as Record<string, unknown>,
    body: source.slice(header[0].length).trim(),
  }
}

export function readFrontmatter(source: string) {
  return readMarkdown(source).fields
}

export function markdown(fields: Record<string, unknown>, body = '') {
  const header = stringify(fields, {
    lineWidth: 0,
    defaultKeyType: 'PLAIN',
    defaultStringType: 'QUOTE_SINGLE',
  })
  return '---\n' + header + '---\n' + (body ? '\n' + body : '')
}
