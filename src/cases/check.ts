import { checkCases } from '#@/cases/catalog.ts'

function run() {
  const { errors, count } = checkCases()
  if (errors.length) {
    console.error(errors.join('\n'))
    process.exitCode = 1
  } else {
    console.log(`已检查 ${count} 条用例，路径、编号和 Frontmatter 校验通过。`)
  }
}

run()
