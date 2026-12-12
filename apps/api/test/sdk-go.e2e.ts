import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PRODUCT_GO_MODULE, PRODUCT_GO_PACKAGE, PRODUCT_SLUG } from '#api/constants/product-config'
import {
  SDK_GO_CLIENT,
  SDK_GO_CONTEXT,
  SDK_GO_FLOOR,
  SDK_GO_RESULT,
  SDK_GO_ROOT,
  SDK_GO_VERSION,
} from '#api/constants/sdk-go'
import { goCallName, goResourceName } from '#api/lib/sdk-languages/go'
import { sdkModel } from '#api/lib/sdk-languages/model'
import { builtDocsReference } from '#api/testing/docs-reference'
import { sdkPlanOf, sdkWorldServer } from '#api/testing/sdk-world'
import type { SdkPlanMethod, SdkRunSummary } from '#api/types/interfaces/sdk-languages'
import { OPENSEND_KEY_ENV, OPENSEND_URL_ENV } from '@open-send/sdk/constants/client'

const ROOT = join(resolve(dirname(fileURLToPath(import.meta.url)), '../../..'), SDK_GO_ROOT)
const MISSING = `The Go SDK runs end to end on Go ${SDK_GO_FLOOR} or newer, and none was found. Install Go ${SDK_GO_FLOOR} or newer so that go and gofmt are on the PATH, then run bun run sdk:go in apps/api again.`
const PASSED_ON = ['GOPATH', 'GOMODCACHE', 'GOCACHE', 'GOTMPDIR', 'GOFLAGS', 'GOENV', 'GOTELEMETRY', 'TMPDIR']
const WEBHOOK_TAIL = [
  'package main',
  '',
  'import (',
  '\t"fmt"',
  '\t"net/http"',
  '\t"net/http/httptest"',
  '\t"os"',
  '\t"strings"',
  '',
  `\t"${PRODUCT_GO_MODULE}"`,
  ')',
  '',
  'func main() {',
  '\tfor _, body := range []string{os.Getenv("DELIVERY_BODY"), os.Getenv("DELIVERY_BODY") + " "} {',
  '\t\trequest := httptest.NewRequest(http.MethodPost, "/", strings.NewReader(body))',
  `\t\trequest.Header.Set(${PRODUCT_GO_PACKAGE}.SignatureHeader, os.Getenv("DELIVERY_SIGNATURE"))`,
  '\t\tanswer := httptest.NewRecorder()',
  '\t\thandle(answer, request)',
  '\t\tfmt.Println(answer.Code, strings.TrimSpace(answer.Body.String()))',
  '\t}',
  '}',
  '',
].join('\n')

const env = (extra: Record<string, string>): Record<string, string> => ({
  PATH: process.env.PATH ?? '',
  HOME: process.env.HOME ?? '',
  ...Object.fromEntries(PASSED_ON.flatMap((name) => (process.env[name] ? [[name, process.env[name] ?? '']] : []))),
  GOPROXY: 'off',
  GOTOOLCHAIN: 'local',
  ...extra,
})

const toolchain = (): { go: string; gofmt: string } => {
  const go = Bun.which('go')
  const gofmt = Bun.which('gofmt')
  if (!go || !gofmt) throw new Error(MISSING)
  const asked = Bun.spawnSync([go, 'env', 'GOVERSION'], { env: env({}) })
  const [major = 0, minor = 0] = (/go(\d+)\.(\d+)/.exec(asked.stdout.toString())?.slice(1) ?? []).map(Number)
  const [floorMajor = 0, floorMinor = 0] = SDK_GO_FLOOR.split('.').map(Number)
  if (major < floorMajor || (major === floorMajor && minor < floorMinor)) {
    throw new Error(`${MISSING} This one is ${major}.${minor}.`)
  }
  return { go, gofmt }
}

const ran = (command: string[], cwd: string, extra: Record<string, string> = {}): string => {
  const done = Bun.spawnSync(command, { cwd, env: env(extra) })
  const report = `${done.stdout.toString()}${done.stderr.toString()}`.trim()
  if (done.exitCode !== 0) throw new Error(`${command.slice(1).join(' ')} failed in ${cwd}:\n${report.slice(-4000)}`)
  return report
}

const examplesFile = (methods: SdkPlanMethod[]): string =>
  [
    'package main',
    '',
    'import (',
    '\t"context"',
    '',
    `\t"${PRODUCT_GO_MODULE}"`,
    ')',
    '',
    'func init() {',
    ...methods.flatMap((method) =>
      method.example === null
        ? []
        : [
            `\texamples[${JSON.stringify(method.name)}] = func(${SDK_GO_CONTEXT} context.Context, ${SDK_GO_CLIENT} *${PRODUCT_GO_PACKAGE}.Client) (any, error) {`,
            ...method.example.split('\n').map((line) => (line ? `\t\t${line}` : '')),
            `\t\treturn ${SDK_GO_RESULT}, err`,
            '\t}',
          ],
    ),
    '}',
    '',
  ].join('\n')

const moduleFile = (): string =>
  [
    `module ${PRODUCT_SLUG}e2e`,
    '',
    `go ${SDK_GO_FLOOR}`,
    '',
    `require ${PRODUCT_GO_MODULE} v${SDK_GO_VERSION}`,
    '',
    `replace ${PRODUCT_GO_MODULE} => ${JSON.stringify(ROOT)}`,
    '',
  ].join('\n')

describe('the Go SDK, end to end', () => {
  test('its own unit tests pass, and every file is formatted and vetted', () => {
    const { go, gofmt } = toolchain()
    expect(ran([gofmt, '-l', '.'], ROOT)).toBe('')
    expect(ran([go, 'vet', './...'], ROOT)).toBe('')
    expect(ran([go, 'vet', './...'], ROOT, { GOOS: 'js', GOARCH: 'wasm' })).toBe('')
    const done = Bun.spawnSync([go, 'test', '-count=1', '-json', './...'], { cwd: ROOT, env: env({}) })
    const events = done.stdout
      .toString()
      .split('\n')
      .filter((line) => line.startsWith('{'))
      .map((line) => JSON.parse(line) as { Action: string; Test?: string })
      .filter((event) => event.Test && !event.Test.includes('/'))
    const passed = events.filter((event) => event.Action === 'pass').length
    const failed = events.filter((event) => event.Action === 'fail').map((event) => event.Test)
    console.log(`go unit tests: ${passed} passed`)
    expect({ exit: done.exitCode, failed, report: done.stderr.toString() }).toEqual({ exit: 0, failed: [], report: '' })
    expect(passed).toBeGreaterThan(20)
  })

  test('every method gives the answer the TypeScript SDK gets, and every printed example and snippet runs', async () => {
    const { go, gofmt } = toolchain()
    const reference = await builtDocsReference()
    const plan = await sdkPlanOf(reference, (example) => example.go, [
      { name: 'goSetup', code: reference.index.snippets.goSetup, tail: '', lines: ['key'] },
      { name: 'goOptions', code: reference.index.snippets.goOptions, tail: '', lines: ['http://localhost:2222 10s'] },
      { name: 'goFirstEmail', code: reference.index.snippets.goFirstEmail, tail: '', lines: ['em_10 queued'] },
      {
        name: 'goCalls',
        code: reference.index.snippets.goCalls,
        tail: '',
        lines: ['1 opened 2026-12-05T09:00:00\\.000Z em_10'],
      },
      {
        name: 'goErrors',
        code: reference.index.snippets.goErrors,
        tail: '',
        lines: ['This workspace already has that domain\\. 409 req_\\S+'],
      },
      {
        name: 'goWebhook',
        code: reference.index.snippets.goWebhook,
        tail: WEBHOOK_TAIL,
        lines: ['200 ok', '400 The signature does not match: the secret is wrong or the body was changed\\.'],
      },
    ])
    const folder = mkdtempSync(join(tmpdir(), `${PRODUCT_SLUG}-go-e2e-`))
    const server = sdkWorldServer()
    try {
      writeFileSync(join(folder, 'go.mod'), moduleFile())
      mkdirSync(join(folder, 'e2e'))
      writeFileSync(join(folder, 'e2e', 'main.go'), readFileSync(join(ROOT, 'testdata', 'e2e', 'main.go')))
      writeFileSync(join(folder, 'e2e', 'examples.go'), examplesFile(plan.methods))
      for (const snippet of plan.snippets) {
        mkdirSync(join(folder, 'snippets', snippet.name), { recursive: true })
        writeFileSync(join(folder, 'snippets', snippet.name, 'snippet.go'), `${snippet.code}\n`)
        if (snippet.tail) writeFileSync(join(folder, 'snippets', snippet.name, 'tail.go'), snippet.tail)
      }
      const unformatted = ran([gofmt, '-l', '.'], folder)
      if (unformatted) throw new Error(`gofmt would change what the docs print:\n${ran([gofmt, '-d', '.'], folder)}`)
      expect(ran([go, 'vet', './...'], folder)).toBe('')
      ran([go, 'build', '-o', `${join(folder, 'bin')}/`, './...'], folder)
      const program = {
        ...plan,
        keyEnv: OPENSEND_KEY_ENV,
        urlEnv: OPENSEND_URL_ENV,
        methods: plan.methods.map((method) => ({
          ...method,
          resource: goResourceName(method.namespace),
          method: goCallName(method.call),
        })),
      }
      const run = Bun.spawn([join(folder, 'bin', 'e2e'), join(folder, 'bin')], {
        env: env({ SDK_E2E_URL: server.url }),
        stdin: new TextEncoder().encode(JSON.stringify(program)),
        stdout: 'pipe',
        stderr: 'pipe',
      })
      const [out, err, exit] = await Promise.all([
        new Response(run.stdout).text(),
        new Response(run.stderr).text(),
        run.exited,
      ])
      const last = out.trim().split('\n').at(-1) ?? ''
      if (!last.startsWith('{')) throw new Error(`the Go program printed no summary: ${err.slice(-2000)}`)
      const summary = JSON.parse(last) as SdkRunSummary
      console.log(
        `go end to end: ${summary.methods} methods called, ${summary.examples} examples run, ${summary.snippets} snippets run, ${summary.webhooks} deliveries checked`,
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
      rmSync(folder, { recursive: true, force: true })
    }
  })
})
