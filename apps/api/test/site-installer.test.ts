import { describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { APP_PATHS } from '#api/constants/app-paths'

const REPO = resolve(import.meta.dir, '../../..')
const SITE_FOLDER = join(REPO, 'apps/web')
const SYSTEM_PATHS_FILE = join(REPO, 'packages/app/constants/system-paths.ts')
const SERVER_INSTALLER = join(REPO, 'apps/server/deploy/install-docker.sh')
const SITE_FILES_SCRIPT = join(REPO, 'packages/app/scripts/site-files.ts')

const systemPaths = (): Record<string, string> => {
  const run = Bun.spawnSync(
    ['bun', '-e', `import { SYSTEM_PATHS } from ${JSON.stringify(SYSTEM_PATHS_FILE)}; console.log(JSON.stringify(SYSTEM_PATHS))`],
    { cwd: join(REPO, 'packages/app'), env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '' } },
  )
  if (run.exitCode !== 0) throw new Error(run.stderr.toString())
  return JSON.parse(run.stdout.toString())
}

describe('the installer the site serves', () => {
  test('is served at the address of the file the build copies', () => {
    const paths = systemPaths()
    const served: string = APP_PATHS.SELF_HOST_INSTALLER
    expect(served).toBe(`/${paths.INSTALLER_FILE}`)
  })

  test("is the Docker installer of a server of one's own, so the repository holds one copy", () => {
    const paths = systemPaths()
    const source = resolve(SITE_FOLDER, paths.SERVER_INSTALLER_SOURCE ?? '')
    expect(source).toBe(SERVER_INSTALLER)
    expect(existsSync(source)).toBe(true)
    expect(readFileSync(source, 'utf8').startsWith('#!/usr/bin/env bash\n')).toBe(true)
  })

  test('is copied by the script that writes the files beside the pages', () => {
    const script = readFileSync(SITE_FILES_SCRIPT, 'utf8')
    expect(script).toContain('SYSTEM_PATHS.SERVER_INSTALLER_SOURCE')
    expect(script).toContain('SYSTEM_PATHS.INSTALLER_FILE')
  })
})
