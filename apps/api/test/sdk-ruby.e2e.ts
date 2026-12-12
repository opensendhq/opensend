import { describe, expect, test } from 'bun:test'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PRODUCT_CLASS, PRODUCT_SLUG } from '#api/constants/product-config'
import { SDK_RUBY_FLOOR, SDK_RUBY_ROOT } from '#api/constants/sdk-ruby'
import { sdkModel } from '#api/lib/sdk-languages/model'
import { builtDocsReference } from '#api/testing/docs-reference'
import { sdkPlanOf, sdkWorldServer } from '#api/testing/sdk-world'
import type { SdkRunSummary } from '#api/types/interfaces/sdk-languages'

const ROOT = join(resolve(dirname(fileURLToPath(import.meta.url)), '../../..'), SDK_RUBY_ROOT)
const MISSING = `The Ruby SDK runs end to end on Ruby ${SDK_RUBY_FLOOR} or newer, and none was found. Install Ruby ${SDK_RUBY_FLOOR} or newer so that ruby is on the PATH, then run bun run sdk:ruby in apps/api again.`

const ruby = (): string => {
  const found = Bun.which('ruby')
  if (!found) throw new Error(MISSING)
  const asked = Bun.spawnSync([found, '-e', 'print RUBY_VERSION'])
  const [major = 0, minor = 0] = asked.stdout.toString().trim().split('.').map(Number)
  const [floorMajor = 0, floorMinor = 0] = SDK_RUBY_FLOOR.split('.').map(Number)
  if (major < floorMajor || (major === floorMajor && minor < floorMinor)) {
    throw new Error(`${MISSING} This one is ${major}.${minor}.`)
  }
  return found
}

const env = (extra: Record<string, string>): Record<string, string> => ({
  PATH: process.env.PATH ?? '',
  HOME: process.env.HOME ?? '',
  LANG: process.env.LANG ?? '',
  ...extra,
})

describe('the Ruby SDK, end to end', () => {
  test('its own unit tests pass', () => {
    const done = Bun.spawnSync([ruby(), '-w', '-Ilib', 'test/all.rb'], { cwd: ROOT, env: env({}) })
    const report = done.stdout.toString()
    const [ran = 0, , failed = -1, broken = -1, skipped = -1] = (
      /(\d+) runs, (\d+) assertions, (\d+) failures, (\d+) errors, (\d+) skips/.exec(report)?.slice(1) ?? []
    ).map(Number)
    console.log(`ruby unit tests: ${ran} ran`)
    expect({ exit: done.exitCode, failed, broken, skipped, warnings: done.stderr.toString() }).toEqual({
      exit: 0,
      failed: 0,
      broken: 0,
      skipped: 0,
      warnings: '',
    })
    expect(ran).toBeGreaterThan(20)
  })

  test('every method gives the answer the TypeScript SDK gets, and every printed example runs', async () => {
    const reference = await builtDocsReference()
    const header = `${PRODUCT_CLASS}::SIGNATURE_HEADER`
    const plan = await sdkPlanOf(reference, (example) => example.ruby, [
      {
        name: 'rubySetup',
        code: reference.index.snippets.rubySetup,
        tail: `puts ${PRODUCT_SLUG}.account.get[:kind]`,
        lines: ['key'],
      },
      {
        name: 'rubyOptions',
        code: reference.index.snippets.rubyOptions,
        tail: `puts "#{${PRODUCT_SLUG}.base_url} #{${PRODUCT_SLUG}.timeout}"`,
        lines: ['http://localhost:2222 10'],
      },
      {
        name: 'rubyFirstEmail',
        code: reference.index.snippets.rubyFirstEmail,
        tail: '',
        lines: ['em_10 queued'],
      },
      {
        name: 'rubyCalls',
        code: reference.index.snippets.rubyCalls,
        tail: '',
        lines: ['1 opened 2026-12-05T09:00:00\\.000Z em_10'],
      },
      {
        name: 'rubyErrors',
        code: reference.index.snippets.rubyErrors,
        tail: '',
        lines: ['This workspace already has that domain\\. 409 req_\\S+'],
      },
      {
        name: 'rubyWebhook',
        code: reference.index.snippets.rubyWebhook,
        tail: [
          `puts handle(delivery["body"], { ${header} => delivery["fresh"] }).join(" ")`,
          `puts handle("#{delivery["body"]} ", { ${header} => delivery["fresh"] }).first`,
        ].join('\n'),
        lines: ['200 ok', '400'],
      },
    ])
    const server = sdkWorldServer()
    try {
      const run = Bun.spawn([ruby(), join(ROOT, 'test/e2e.rb'), join(ROOT, 'lib')], {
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
      if (!last.startsWith('{')) throw new Error(`the Ruby program printed no summary: ${err.slice(-2000)}`)
      const summary = JSON.parse(last) as SdkRunSummary
      console.log(
        `ruby end to end: ${summary.methods} methods called, ${summary.examples} examples run, ${summary.snippets} snippets run, ${summary.webhooks} deliveries checked`,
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
