import { describe, expect, test } from 'bun:test'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PRODUCT_PACKAGIST_PACKAGE } from '#api/constants/product-config'
import { SDK_LARAVEL_ROOT, SDK_LARAVEL_SNIPPETS } from '#api/constants/sdk-laravel'
import { SDK_PHP_FLOOR, SDK_PHP_MANIFEST, SDK_PHP_VERSION } from '#api/constants/sdk-php'
import { builtDocsReference } from '#api/testing/docs-reference'
import { sdkPlanOf, sdkWorldServer } from '#api/testing/sdk-world'

const ROOT = join(resolve(dirname(fileURLToPath(import.meta.url)), '../../..'), SDK_LARAVEL_ROOT)
const MISSING = `The Laravel package is tested on PHP ${SDK_PHP_FLOOR} or newer with its curl extension, and with Composer, and one of them was not found. Install both so that php and composer are on the PATH.`
const PASSED = /OK \((\d+) tests?, (\d+) assertions?\)/
const E2E_TESTS = 5

interface Php {
  command: string
  minor: string
}

interface Suite {
  exit: number
  tests: number
  report: string
}

const php = (): Php => {
  const found = Bun.which('php')
  if (!found) throw new Error(MISSING)
  const asked = Bun.spawnSync([found, '-r', 'echo PHP_VERSION, " ", extension_loaded("curl") ? "curl" : "none";'])
  const [version = '', curl = ''] = asked.stdout.toString().trim().split(' ')
  const [major = 0, minor = 0] = version.split('.').map(Number)
  const [floorMajor = 0, floorMinor = 0] = SDK_PHP_FLOOR.split('.').map(Number)
  if (major < floorMajor || (major === floorMajor && minor < floorMinor)) {
    throw new Error(`${MISSING} This PHP is ${major}.${minor}.`)
  }
  if (curl !== 'curl') throw new Error(`${MISSING} This PHP has no curl extension.`)
  return { command: found, minor: `${major}${minor}` }
}

const env = (extra: Record<string, string>): Record<string, string> => ({
  PATH: process.env.PATH ?? '',
  HOME: process.env.HOME ?? '',
  LANG: process.env.LANG ?? '',
  TMPDIR: process.env.TMPDIR ?? '',
  COMPOSER_NO_INTERACTION: '1',
  ...extra,
})

const installed = (runtime: Php): string => {
  const composer = Bun.which('composer')
  if (!composer) throw new Error(MISSING)
  const manifest = `composer.php${runtime.minor}.json`
  const vendor = `vendor-php${runtime.minor}`
  const wanted = `${JSON.stringify(
    {
      ...JSON.parse(readFileSync(join(ROOT, SDK_PHP_MANIFEST), 'utf8')),
      repositories: [
        {
          type: 'path',
          url: '../php',
          options: { symlink: true, versions: { [PRODUCT_PACKAGIST_PACKAGE]: SDK_PHP_VERSION } },
        },
      ],
    },
    null,
    4,
  )}\n`
  const current = existsSync(join(ROOT, manifest)) ? readFileSync(join(ROOT, manifest), 'utf8') : ''
  if (current === wanted && existsSync(join(ROOT, vendor, 'autoload.php'))) return vendor
  writeFileSync(join(ROOT, manifest), wanted)
  const done = Bun.spawnSync([runtime.command, composer, 'update', '--no-progress'], {
    cwd: ROOT,
    env: env({ COMPOSER: manifest, COMPOSER_VENDOR_DIR: vendor }),
  })
  if (done.exitCode !== 0) {
    throw new Error(`Composer could not install what the Laravel package needs: ${done.stderr.toString().slice(-2000)}`)
  }
  return vendor
}

const suite = async (runtime: Php, vendor: string, name: string, extra: Record<string, string>): Promise<Suite> => {
  const run = Bun.spawn(
    [runtime.command, join(vendor, 'bin/phpunit'), '--bootstrap', join(vendor, 'autoload.php'), '--testsuite', name],
    { cwd: ROOT, env: env(extra), stdout: 'pipe', stderr: 'pipe' },
  )
  const [out, err, exit] = await Promise.all([
    new Response(run.stdout).text(),
    new Response(run.stderr).text(),
    run.exited,
  ])
  const tests = Number(PASSED.exec(out)?.[1] ?? 0)
  return { exit, tests, report: exit === 0 && tests > 0 ? '' : `${out.slice(-4000)} ${err.slice(-2000)}` }
}

describe('the Laravel package, end to end', () => {
  test('its own unit tests pass', async () => {
    const runtime = php()
    const done = await suite(runtime, installed(runtime), 'unit', {})
    console.log(`laravel unit tests: ${done.tests} ran`)
    expect({ exit: done.exit, report: done.report }).toEqual({ exit: 0, report: '' })
    expect(done.tests).toBeGreaterThan(15)
  })

  test('mail, the facade, webhooks and the printed snippets work against the API', async () => {
    const runtime = php()
    const vendor = installed(runtime)
    const reference = await builtDocsReference()
    const plan = await sdkPlanOf(reference, () => null, [])
    const snippets = Object.fromEntries(
      Object.entries(reference.index.snippets).filter(([name]) => SDK_LARAVEL_SNIPPETS.includes(name)),
    )
    expect(Object.keys(snippets).toSorted()).toEqual(SDK_LARAVEL_SNIPPETS.toSorted())
    const folder = mkdtempSync(join(tmpdir(), 'sdk-laravel-'))
    const file = join(folder, 'plan.json')
    writeFileSync(file, JSON.stringify({ control: plan.control, delivery: plan.delivery, snippets }))
    const server = sdkWorldServer()
    try {
      const done = await suite(runtime, vendor, 'e2e', { SDK_E2E_URL: server.url, SDK_E2E_PLAN: file })
      console.log(`laravel end to end: ${done.tests} tests ran, ${SDK_LARAVEL_SNIPPETS.length} snippets among them`)
      expect({ exit: done.exit, report: done.report }).toEqual({ exit: 0, report: '' })
      expect(done.tests).toBe(E2E_TESTS)
    } finally {
      server.stop()
      rmSync(folder, { recursive: true, force: true })
    }
  })
})
