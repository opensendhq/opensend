import {
  DASHBOARD_SETUP_CODE_MIN,
  dashboardSetupCodeFits,
} from '@repo/api/constants/dashboard-host'
import { randomBytes } from 'node:crypto'
import { chmodSync, existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import {
  SERVER_COMMAND_NAME,
  SERVER_SERVICE_NAME,
  SERVER_SETUP_CODE_FLAG,
  SERVER_SETUP_FRESH_SUFFIX,
  SERVER_SETUP_HTTPS,
  SERVER_SETUP_KEPT,
  SERVER_SETUP_PRIVATE_MODE,
  SERVER_SETUP_PROBLEMS,
  SERVER_SETUP_PUBLIC_MODE,
  SERVER_SETUP_RUN_MODE,
  SERVER_SETUP_SECRET_BYTES,
  SERVER_SETUP_URL_FLAG,
  SERVER_SETUP_WRITTEN,
  serverCertificateTimer,
  serverCertificateUnit,
  serverProxyFile,
  serverServiceUnit,
  serverSettingsFile,
  serverWrapper,
} from '#server/constants/server-setup'
import { serverSystemPaths } from '#server/constants/server-system-paths'
import type { ServerSetupFile, ServerSetupResult } from '#server/types/interfaces/server-setup'

const publicHostOf = (value: string): string | null => {
  if (!URL.canParse(value)) return null
  const parsed = new URL(value)
  const plain = parsed.pathname === '/' && !parsed.search && !parsed.hash && !parsed.port
  const named = parsed.protocol === SERVER_SETUP_HTTPS && parsed.hostname.includes('.')
  return plain && named && !parsed.username ? parsed.hostname : null
}

export const setupFiles = (
  url: string,
  secret: string,
  setupCode: string | null = null,
): ServerSetupFile[] | null => {
  const host = publicHostOf(url)
  if (!host) return null
  const paths = serverSystemPaths(SERVER_SERVICE_NAME, SERVER_COMMAND_NAME)
  const input = { url: new URL(url).origin, secret, setupCode }
  const shown = SERVER_SETUP_PUBLIC_MODE
  return [
    {
      path: paths.settingsFile,
      body: serverSettingsFile(input, paths),
      mode: SERVER_SETUP_PRIVATE_MODE,
      keep: true,
    },
    { path: paths.proxyFile, body: serverProxyFile(host), mode: shown, keep: false },
    { path: paths.serviceUnit, body: serverServiceUnit(paths), mode: shown, keep: false },
    {
      path: paths.certificateUnit,
      body: serverCertificateUnit(host, paths),
      mode: shown,
      keep: false,
    },
    { path: paths.certificateTimer, body: serverCertificateTimer(), mode: shown, keep: false },
    { path: paths.wrapper, body: serverWrapper(paths), mode: SERVER_SETUP_RUN_MODE, keep: false },
  ]
}

export const runSetup = (
  url: string | undefined,
  root: string,
  setupCode?: string,
): ServerSetupResult => {
  if (!url) return { done: false, lines: [SERVER_SETUP_PROBLEMS.noUrl(SERVER_SETUP_URL_FLAG)] }
  if (setupCode !== undefined && !dashboardSetupCodeFits(setupCode)) {
    const problem = SERVER_SETUP_PROBLEMS.notCode(SERVER_SETUP_CODE_FLAG, DASHBOARD_SETUP_CODE_MIN)
    return { done: false, lines: [problem] }
  }
  const secret = randomBytes(SERVER_SETUP_SECRET_BYTES).toString('hex')
  const files = setupFiles(url, secret, setupCode ?? null)
  if (!files) return { done: false, lines: [SERVER_SETUP_PROBLEMS.notHttps(url)] }
  const lines: string[] = []
  for (const file of files) {
    const target = join(root, file.path)
    if (file.keep && existsSync(target)) {
      lines.push(`${SERVER_SETUP_KEPT} ${file.path}`)
      continue
    }
    const fresh = `${target}${SERVER_SETUP_FRESH_SUFFIX}`
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(fresh, file.body, { mode: file.mode })
    chmodSync(fresh, file.mode)
    renameSync(fresh, target)
    lines.push(`${SERVER_SETUP_WRITTEN} ${file.path}`)
  }
  return { done: true, lines }
}
