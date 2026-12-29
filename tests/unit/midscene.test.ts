import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

test('可选 Midscene 回放从业务项目读取步骤截图并输出到当前环境', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'caserelay replay-'))
  t.after(() => rmSync(root, { force: true, recursive: true }))
  const evidence = {
    id: 'replay-01',
    environment: 'ft',
    title: '示例',
    steps: [{ title: '打开页面', content: '验证内容', screenshot: '1.png' }],
  }
  const pixel = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    'base64',
  )
  writeFileSync(join(root, '1.png'), pixel)
  writeFileSync(join(root, 'evidence.json'), JSON.stringify(evidence))
  const result = spawnSync(
    process.execPath,
    [
      join(process.cwd(), 'skills/cr-run-case/scripts/midscene.mjs'),
      'evidence.json',
    ],
    {
      cwd: root,
      encoding: 'utf8',
      env: { ...process.env, NODE_PATH: join(process.cwd(), 'node_modules') },
    },
  )
  assert.equal(result.status, 0, result.stderr)
  const url = result.stdout.match(
    /replayUrl: (\/midscene-reports\/ft\/[^\r\n]+\.html)/,
  )?.[1]
  assert.ok(url, result.stdout)
  assert.ok(statSync(join(root, 'docs/public', url)).size > 0)
})
