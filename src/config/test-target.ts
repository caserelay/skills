import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { resolve, join } from 'node:path'

// Installed Skills may live outside the project. Only load JSON from the caller's workspace.
function configDir() {
  return resolve(process.env.NODE_CONFIG_DIR || 'config/env')
}

export function validName(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^[\p{L}\p{N}][\p{L}\p{N} ._-]*$/u.test(value) &&
    value.trim() === value
  )
}

export function listEnvironments() {
  return readdirSync(configDir(), {
    withFileTypes: true,
  })
    .filter((file) => file.isFile() && file.name.endsWith('.json'))
    .map((file) => file.name.slice(0, -5))
    .filter(
      (name) =>
        validName(name) &&
        !/^(default|local(?:-.*)?|custom-environment-variables)$/.test(name),
    )
}

export function validateEnvironment(environment: string) {
  const environments = listEnvironments()
  if (!environments.includes(environment))
    throw new Error(
      `未配置环境「${environment}」，可选值为 ${environments.join('、')}`,
    )
}

export function resolveTarget(
  environment = process.env.NODE_ENV || 'development',
) {
  validateEnvironment(environment)
  const settings: Record<string, unknown> = {}
  for (const name of [
    'default',
    environment,
    'local',
    'local-' + environment,
  ]) {
    const path = join(configDir(), name + '.json')
    if (existsSync(path))
      Object.assign(
        settings,
        JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, '')),
      )
  }
  if (process.env.NODE_CONFIG)
    Object.assign(settings, JSON.parse(process.env.NODE_CONFIG))
  const { site, baseURL } = settings
  if (!validName(site))
    throw new Error('请在 config/env/default.json 中填写有效的站点名称 site。')
  const url =
    typeof baseURL === 'string' && /^https?:\/\//i.test(baseURL)
      ? URL.parse(baseURL)
      : null
  if (
    typeof baseURL !== 'string' ||
    !url ||
    url.username ||
    url.password ||
    /\s/.test(baseURL)
  )
    throw new Error(
      '请在 config/env/' +
        environment +
        '.json 中填写完整的 HTTP(S) 地址 baseURL，不能包含空白或登录凭据。',
    )
  return { site, environment, baseURL }
}
