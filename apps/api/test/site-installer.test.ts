import { describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { APP_PATHS } from '#api/constants/app-paths'
import { PRODUCT_REPOSITORY_URL, PRODUCT_SITE_URL } from '#api/constants/product-config'

const REPO = resolve(import.meta.dir, '../../..')
const SITE_FOLDER = join(REPO, 'apps/web')
const SYSTEM_PATHS_FILE = join(REPO, 'packages/app/constants/system-paths.ts')
const SERVER_INSTALLER = join(REPO, 'apps/server/deploy/install-docker.sh')
const SITE_FILES_SCRIPT = join(REPO, 'packages/app/scripts/site-files.ts')
const DEPLOY_FOLDER = join(REPO, 'apps/server/deploy')
const INSTALL_WAYS_SCRIPT = `
import { HOMEPAGE_INSTALL_DEFAULT_WAY, HOMEPAGE_INSTALL_WAYS } from ${JSON.stringify(join(REPO, 'packages/app/constants/homepage-install.ts'))}
import { DOCS_PAGE_HOSTING } from ${JSON.stringify(join(REPO, 'packages/app/constants/docs-pages-hosting.ts'))}
console.log(JSON.stringify({
  first: HOMEPAGE_INSTALL_DEFAULT_WAY,
  ways: HOMEPAGE_INSTALL_WAYS.map(({ id, recipe }) => ({
    id,
    file: recipe.file,
    guide: recipe.guide,
    commands: recipe.commands.map((command) => command.code),
  })),
  sections: DOCS_PAGE_HOSTING.sections.map((section) => section.id),
}))`

type InstallWay = { id: string; file?: string; guide?: string; commands: string[] }
type InstallWays = { first: string; ways: InstallWay[]; sections: string[] }

const systemPaths = (): Record<string, string> => {
  const run = Bun.spawnSync(
    ['bun', '-e', `import { SYSTEM_PATHS } from ${JSON.stringify(SYSTEM_PATHS_FILE)}; console.log(JSON.stringify(SYSTEM_PATHS))`],
    { cwd: join(REPO, 'packages/app'), env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '' } },
  )
  if (run.exitCode !== 0) throw new Error(run.stderr.toString())
  return JSON.parse(run.stdout.toString())
}

const installWays = (): InstallWays => {
  const run = Bun.spawnSync(['bun', '-e', INSTALL_WAYS_SCRIPT], {
    cwd: join(REPO, 'packages/app'),
    env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '' },
  })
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

describe("the ways the homepage's Self-host button opens", () => {
  test('start with the line that runs the installer the site serves', () => {
    const { first, ways } = installWays()
    expect(ways[0]?.id).toBe(first)
    expect(ways[0]?.commands).toEqual([
      `curl -fsSL ${PRODUCT_SITE_URL}${APP_PATHS.SELF_HOST_INSTALLER} | sudo bash`,
    ])
  })

  test('fetch the installer without Docker from the public repository', () => {
    const bare = installWays().ways.find((way) => way.id === 'bare')
    expect(bare?.commands[0]?.split(/\s+/)).toEqual([
      'curl',
      '-fsSL',
      `${PRODUCT_REPOSITORY_URL}/raw/main/apps/server/deploy/${bare?.file}`,
      '\\',
      '|',
      'sudo',
      'bash',
      '-s',
      'https://mail.example.com',
    ])
  })

  test('link a file and a section of the guide that exist, and each has something to use', () => {
    const { ways, sections } = installWays()
    const open = ways.filter((way) => way.guide)
    expect(open.length).toBeGreaterThan(1)
    for (const way of open) {
      expect(sections).toContain(way.guide?.split('#')[1] ?? '')
      if (way.file) expect(existsSync(join(DEPLOY_FOLDER, way.file))).toBe(true)
      expect(Boolean(way.file) || way.commands.length > 0).toBe(true)
    }
  })
})
