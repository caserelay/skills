export function ruleFolder(caseKey: string) {
  return caseKey.slice(0, caseKey.lastIndexOf('/'))
}

export interface BusinessRule {
  title: string
  body: string
}
