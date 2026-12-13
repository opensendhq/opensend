import { describe, expect, test } from 'bun:test'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PRODUCT_PHP_NAMESPACE, PRODUCT_SLUG } from '#api/constants/product-config'
import { SDK_PHP_FLOOR, SDK_PHP_ROOT, SDK_PHP_WEBHOOK } from '#api/constants/sdk-php'
import { sdkModel } from '#api/lib/sdk-languages/model'
import { builtDocsReference } from '#api/testing/docs-reference'
import { sdkPlanOf, sdkWorldServer } from '#api/testing/sdk-world'
import type { SdkRunSummary } from '#api/types/interfaces/sdk-languages'

const ROOT = join(resolve(dirname(fileURLToPath(import.meta.url)), '../../..'), SDK_PHP_ROOT)
const MISSING = `The PHP SDK runs end to end on PHP ${SDK_PHP_FLOOR} or newer with its curl extension, and none was found. Install PHP ${SDK_PHP_FLOOR} or newer so that php is on the PATH, then run bun run sdk:php in apps/api again.`

const php = (): string => {
  const found = Bun.which('php')
  if (!found) throw new Error(MISSING)
  const asked = Bun.spawnSync([found, '-r', 'echo PHP_VERSION, " ", extension_loaded("curl") ? "curl" : "none";'])
  const [version = '', curl = ''] = asked.stdout.toString().trim().split(' ')
  const [major = 0, minor = 0] = version.split('.').map(Number)
  const [floorMajor = 0, floorMinor = 0] = SDK_PHP_FLOOR.split('.').map(Number)
  if (major < floorMajor || (major === floorMajor && minor < floorMinor)) {
    throw new Error(`${MISSING} This one is ${major}.${minor}.`)
  }
  if (curl !== 'curl') throw new Error(`${MISSING} This one has no curl extension.`)
  return found
}

const env = (extra: Record<string, string>): Record<string, string> => ({
  PATH: process.env.PATH ?? '',
  HOME: process.env.HOME ?? '',
  LANG: process.env.LANG ?? '',
  TMPDIR: process.env.TMPDIR ?? '',
  ...extra,
})

describe('the PHP SDK, end to end', () => {
  test('its own unit tests pass', () => {
    const done = Bun.spawnSync([php(), 'tests/all.php'], { cwd: ROOT, env: env({}) })
    const report = done.stdout.toString()
    const [ran = 0, , failed = -1] = (
      /(\d+) runs, (\d+) assertions, (\d+) failures/.exec(report)?.slice(1) ?? []
    ).map(Number)
    console.log(`php unit tests: ${ran} ran`)
    expect({ exit: done.exitCode, failed, warnings: done.stderr.toString(), report: failed === 0 ? '' : report }).toEqual({
      exit: 0,
      failed: 0,
      warnings: '',
      report: '',
    })
    expect(ran).toBeGreaterThan(20)
  })

  test('every method gives the answer the TypeScript SDK gets, and every printed example runs', async () => {
    const reference = await builtDocsReference()
    const header = `\\${PRODUCT_PHP_NAMESPACE}\\${SDK_PHP_WEBHOOK}::SIGNATURE_HEADER`
    const plan = await sdkPlanOf(reference, (example) => example.php, [
      {
        name: 'phpSetup',
        code: reference.index.snippets.phpSetup,
        tail: `echo $${PRODUCT_SLUG}->account->get()['kind'], "\\n";`,
        lines: ['key'],
      },
      {
        name: 'phpOptions',
        code: reference.index.snippets.phpOptions,
        tail: `echo "{$${PRODUCT_SLUG}->baseUrl} {$${PRODUCT_SLUG}->timeout}\\n";`,
        lines: ['http://localhost:2222 10'],
      },
      {
        name: 'phpFirstEmail',
        code: reference.index.snippets.phpFirstEmail,
        tail: '',
        lines: ['em_10 queued'],
      },
      {
        name: 'phpCalls',
        code: reference.index.snippets.phpCalls,
        tail: '',
        lines: ['1 opened 2026-12-05T09:00:00\\.000Z em_10'],
      },
      {
        name: 'phpErrors',
        code: reference.index.snippets.phpErrors,
        tail: '',
        lines: ['This workspace already has that domain\\. 409 req_\\S+'],
      },
      {
        name: 'phpWebhook',
        code: reference.index.snippets.phpWebhook,
        tail: [
          `echo implode(' ', handle($delivery['body'], [${header} => $delivery['fresh']])), "\\n";`,
          `echo handle($delivery['body'] . ' ', [${header} => $delivery['fresh']])[0], "\\n";`,
        ].join('\n'),
        lines: ['200 ok', '400'],
      },
    ])
    const server = sdkWorldServer()
    try {
      const run = Bun.spawn([php(), join(ROOT, 'tests/e2e.php'), join(ROOT, 'src')], {
        env: env({ SDK_E2E_URL: server.url }),
        stdin: new TextEncoder().encode(JSON.stringify(plan)),
        stdout: 'pipe',
        stderr: 'pipe',
      })
      const [out, err, exit] = await Promise.all([
        new Response(run.stdout).text(),
        new Response(run.stderr).text(),
        run.exited,
      ])
      const last = out.trim().split('\n').at(-1) ?? ''
      if (!last.startsWith('{')) {
        throw new Error(`the PHP program printed no summary: ${out.slice(-1000)} ${err.slice(-2000)}`)
      }
      const summary = JSON.parse(last) as SdkRunSummary
      console.log(
        `php end to end: ${summary.methods} methods called, ${summary.examples} examples run, ${summary.snippets} snippets run, ${summary.webhooks} deliveries checked`,
      )
      expect(summary.failures).toEqual([])
      expect({ exit, methods: summary.methods, examples: summary.examples }).toEqual({
        exit: 0,
        methods: sdkModel().methods.length,
        examples: plan.methods.filter((method) => method.example !== null).length,
      })
      expect(summary.methods).toBeGreaterThan(100)
      expect({ snippets: summary.snippets, webhooks: summary.webhooks }).toEqual({
        snippets: plan.snippets.length,
        webhooks: 2,
      })
    } finally {
      server.stop()
    }
  })
})
