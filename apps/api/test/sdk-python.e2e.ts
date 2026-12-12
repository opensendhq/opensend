import { describe, expect, test } from 'bun:test'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SDK_PYTHON_FLOOR, SDK_PYTHON_ROOT } from '#api/constants/sdk-python'
import { sdkModel } from '#api/lib/sdk-languages/model'
import { builtDocsReference } from '#api/testing/docs-reference'
import { sdkPlanOf, sdkWorldServer } from '#api/testing/sdk-world'
import type { SdkRunSummary } from '#api/types/interfaces/sdk-languages'

const ROOT = join(resolve(dirname(fileURLToPath(import.meta.url)), '../../..'), SDK_PYTHON_ROOT)
const MISSING = `The Python SDK runs end to end on Python ${SDK_PYTHON_FLOOR} or newer, and none was found. Install Python ${SDK_PYTHON_FLOOR} or newer so that python3 is on the PATH, then run bun run sdk:python in apps/api again.`

const python = (): string => {
  const found = Bun.which('python3') ?? Bun.which('python')
  if (!found) throw new Error(MISSING)
  const asked = Bun.spawnSync([found, '-c', 'import sys; print("%d.%d" % sys.version_info[:2])'])
  const [major = 0, minor = 0] = asked.stdout.toString().trim().split('.').map(Number)
  const [floorMajor = 0, floorMinor = 0] = SDK_PYTHON_FLOOR.split('.').map(Number)
  if (major < floorMajor || (major === floorMajor && minor < floorMinor)) {
    throw new Error(`${MISSING} This one is ${major}.${minor}.`)
  }
  return found
}

const env = (extra: Record<string, string>): Record<string, string> => ({
  PATH: process.env.PATH ?? '',
  HOME: process.env.HOME ?? '',
  PYTHONNOUSERSITE: '1',
  PYTHONDONTWRITEBYTECODE: '1',
  ...extra,
})

describe('the Python SDK, end to end', () => {
  test('its own unit tests pass', () => {
    const done = Bun.spawnSync([python(), '-B', '-m', 'unittest', 'discover', '-s', 'tests'], {
      cwd: ROOT,
      env: env({ PYTHONPATH: join(ROOT, 'src') }),
    })
    const report = done.stderr.toString()
    const ran = Number(/Ran (\d+) tests?/.exec(report)?.[1] ?? 0)
    console.log(`python unit tests: ${ran} ran`)
    expect({ exit: done.exitCode, tail: report.trim().split('\n').slice(-3) }).toEqual({
      exit: 0,
      tail: expect.arrayContaining(['OK']),
    })
    expect(ran).toBeGreaterThan(20)
  })

  test('every method gives the answer the TypeScript SDK gets, and every printed example runs', async () => {
    const reference = await builtDocsReference()
    const plan = await sdkPlanOf(reference, (example) => example.python, [
      {
        name: 'pythonSetup',
        code: reference.index.snippets.pythonSetup,
        tail: 'print(opensend.account.get()["kind"])',
        lines: ['key'],
      },
      {
        name: 'pythonOptions',
        code: reference.index.snippets.pythonOptions,
        tail: 'print(opensend.base_url, opensend.timeout)',
        lines: ['http://localhost:2222 10\\.0'],
      },
      {
        name: 'pythonFirstEmail',
        code: reference.index.snippets.pythonFirstEmail,
        tail: '',
        lines: ['em_10 queued'],
      },
      {
        name: 'pythonCalls',
        code: reference.index.snippets.pythonCalls,
        tail: '',
        lines: ['1 opened 2026-12-05T09:00:00\\.000Z em_10'],
      },
      {
        name: 'pythonErrors',
        code: reference.index.snippets.pythonErrors,
        tail: '',
        lines: ['This workspace already has that domain\\. 409 req_\\S+'],
      },
      {
        name: 'pythonWebhook',
        code: reference.index.snippets.pythonWebhook,
        tail: [
          'print(*handle(DELIVERY["body"].encode(), {SIGNATURE_HEADER: DELIVERY["fresh"]}))',
          'print(handle((DELIVERY["body"] + " ").encode(), {SIGNATURE_HEADER: DELIVERY["fresh"]})[0])',
        ].join('\n'),
        lines: ['200 ok', '400'],
      },
    ])
    const server = sdkWorldServer()
    try {
      const run = Bun.spawn([python(), '-I', '-B', join(ROOT, 'tests/e2e.py'), join(ROOT, 'src')], {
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
      if (!last.startsWith('{')) throw new Error(`the Python program printed no summary: ${err.slice(-2000)}`)
      const summary = JSON.parse(last) as SdkRunSummary
      console.log(
        `python end to end: ${summary.methods} methods called, ${summary.examples} examples run, ${summary.snippets} snippets run, ${summary.webhooks} deliveries checked`,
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
