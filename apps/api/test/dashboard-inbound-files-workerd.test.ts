import { afterAll, describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join as joinPath } from 'node:path'

interface Put {
  key: string
  size: number
  stream: boolean
  type: string | null
}

interface Outcome {
  fixed: string
  exact: Put | string
  chunked: Put | string
  short: Put | string
  long: Put | string
  stalled: Put | string
  stalledMs: number
  unmeasured: Put | string
  bytes: Put | string
  refused: string
  private: string
  asked: string[]
}

const API_ROOT = joinPath(import.meta.dir, '..')
const RESULT_MARK = 'INBOUND_FILES_WORKERD_RESULT '
const HOST = 'https://files.stand-in.test'
const SIZE = 70_000

const workerdBinary = (): string => {
  const fromApi = createRequire(joinPath(API_ROOT, 'package.json'))
  const fromWrangler = createRequire(fromApi.resolve('wrangler/package.json'))
  const fromMiniflare = createRequire(fromWrangler.resolve('miniflare'))
  return (fromMiniflare('workerd') as { default: string }).default
}

const configured = readFileSync(joinPath(API_ROOT, 'wrangler.dashboard.jsonc'), 'utf8')
const compatibilityDate = /"compatibility_date":\s*"([^"]+)"/.exec(configured)?.[1] ?? ''
const compatibilityFlags = (/"compatibility_flags":\s*\[([^\]]*)\]/.exec(configured)?.[1] ?? '')
  .split(',')
  .map((flag) => flag.trim())
  .filter(Boolean)

const work = mkdtempSync(joinPath(tmpdir(), 'inbound-files-workerd-'))

const entry = `import { bucketFiles } from ${JSON.stringify(joinPath(API_ROOT, 'src/lib/dashboard/files.ts'))}
import { fileDownload } from ${JSON.stringify(joinPath(API_ROOT, 'src/lib/dashboard/file-download.ts'))}

const kept = () => {
  const puts = []
  const bucket = {
    put: async (key, value, options) => {
      const stream = value instanceof ReadableStream
      const bytes = stream ? new Uint8Array(await new Response(value).arrayBuffer()) : value
      puts.push({
        key,
        size: bytes.byteLength,
        stream,
        type: options && options.httpMetadata ? options.httpMetadata.contentType : null,
      })
    },
    get: async () => null,
    delete: async () => {},
    list: async () => ({ objects: [], truncated: false }),
  }
  return { puts, files: bucketFiles(bucket) }
}

const settled = (work) =>
  Promise.race([
    work.then(
      (put) => put,
      () => 'rejected',
    ),
    new Promise((resolve) => setTimeout(() => resolve('hung'), 4000)),
  ])

const copied = async (path, size, timeoutMs) => {
  const { puts, files } = kept()
  const got = await fileDownload()(${JSON.stringify(HOST)} + path, timeoutMs)
  if (!got.ok) return got.fault
  return settled(files.put('inbound/ws_1/in_1/att_1_0', got.body, 'application/pdf', size).then(() => puts[0]))
}

export default {
  async test() {
    const whole = kept()
    await whole.files.put('img_1.png', new Uint8Array([1, 2, 3]), 'image/png')
    const started = Date.now()
    const stalled = await copied('/stall', ${SIZE}, 300)
    const stalledMs = Date.now() - started
    const outcome = {
      fixed: typeof FixedLengthStream,
      exact: await copied('/exact', ${SIZE}, 5000),
      chunked: await copied('/chunked', ${SIZE}, 5000),
      short: await copied('/short', ${SIZE}, 5000),
      long: await copied('/long', ${SIZE}, 5000),
      stalled,
      stalledMs,
      unmeasured: await copied('/exact', undefined, 5000),
      bytes: whole.puts[0],
      refused: await copied('/gone', ${SIZE}, 5000),
      private: await copied('/inside', ${SIZE}, 5000),
      asked: await (await fetch(${JSON.stringify(HOST)} + '/asked')).json(),
    }
    console.log(${JSON.stringify(RESULT_MARK)} + JSON.stringify(outcome))
  },
}
`

const standIn = `const asked = []
const bytes = (size) => new Uint8Array(size).fill(7)
const inParts = (size, stall) => {
  let sent = 0
  return new ReadableStream({
    async pull(controller) {
      if (sent === 1 && stall) await new Promise((resolve) => setTimeout(resolve, 20000))
      if (sent === 2) {
        controller.close()
        return
      }
      sent += 1
      controller.enqueue(bytes(size / 2))
    },
  })
}

export default {
  async fetch(request) {
    const url = new URL(request.url)
    if (url.pathname === '/asked') return Response.json(asked)
    asked.push(request.method + ' ' + url.pathname + ' ' + request.redirect + ' ' + request.headers.get('user-agent'))
    if (url.pathname === '/exact') return new Response(bytes(${SIZE}))
    if (url.pathname === '/short') return new Response(bytes(${SIZE} - 1000))
    if (url.pathname === '/long') return new Response(bytes(${SIZE} + 1000))
    if (url.pathname === '/chunked') return new Response(inParts(${SIZE}, false))
    if (url.pathname === '/stall') return new Response(inParts(${SIZE}, true))
    if (url.pathname === '/inside') {
      return new Response(null, { status: 302, headers: { location: 'https://127.0.0.1/file' } })
    }
    return new Response('gone', { status: 404 })
  },
}
`

const config = `using Workerd = import "/workerd/workerd.capnp";
const unitTests :Workerd.Config = (
  services = [
    ( name = "copy", worker = .copy ),
    ( name = "platform", worker = .platform ),
  ],
);
const copy :Workerd.Worker = (
  modules = [( name = "worker", esModule = embed "copy.js" )],
  compatibilityDate = "${compatibilityDate}",
  compatibilityFlags = [${compatibilityFlags.join(', ')}],
  globalOutbound = "platform",
);
const platform :Workerd.Worker = (
  modules = [( name = "worker", esModule = embed "platform.js" )],
  compatibilityDate = "${compatibilityDate}",
);
`

writeFileSync(joinPath(work, 'entry.js'), entry)
writeFileSync(joinPath(work, 'platform.js'), standIn)
writeFileSync(joinPath(work, 'config.capnp'), config)

const built = Bun.spawnSync(
  [
    process.execPath,
    'build',
    joinPath(work, 'entry.js'),
    `--outfile=${joinPath(work, 'copy.js')}`,
    '--target=browser',
    '--format=esm',
    '--conditions=workerd',
    '--conditions=worker',
    '--conditions=browser',
    '--external=node:*',
    '--external=cloudflare:*',
  ],
  { cwd: API_ROOT, stdout: 'pipe', stderr: 'pipe' },
)

const ran = built.success
  ? Bun.spawnSync([workerdBinary(), 'test', joinPath(work, 'config.capnp')], {
      stdout: 'pipe',
      stderr: 'pipe',
    })
  : null
const output = ran ? `${ran.stdout.toString()}\n${ran.stderr.toString()}` : ''
const line = output.split('\n').find((entry) => entry.includes(RESULT_MARK))
const outcome: Outcome | null = line
  ? (JSON.parse(line.slice(line.indexOf(RESULT_MARK) + RESULT_MARK.length)) as Outcome)
  : null

afterAll(() => {
  rmSync(work, { recursive: true, force: true })
})

describe("copying a received file in Cloudflare's own runtime", () => {
  test('the copy is bundled as the Worker bundles it and runs in workerd', () => {
    expect(compatibilityDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(built.stderr.toString()).not.toContain('error')
    expect(built.success).toBe(true)
    expect(ran?.exitCode).toBe(0)
    expect(outcome).not.toBeNull()
    expect(outcome?.fixed).toBe('function')
  })

  test('a file of the announced length reaches the bucket as a stream, whole', () => {
    const stored = { key: 'inbound/ws_1/in_1/att_1_0', size: SIZE, stream: true, type: 'application/pdf' }
    expect(outcome?.exact).toEqual(stored)
    expect(outcome?.chunked).toEqual(stored)
  })

  test('a file that is shorter or longer than announced is not stored, and nothing hangs', () => {
    expect(outcome?.short).toBe('rejected')
    expect(outcome?.long).toBe('rejected')
  })

  test('a link that stops answering ends when its time is up', () => {
    expect(outcome?.stalled).toBe('rejected')
    expect(outcome?.stalledMs).toBeGreaterThanOrEqual(250)
    expect(outcome?.stalledMs).toBeLessThan(3000)
  })

  test('bytes and a stream of no announced length go to the bucket as bytes', () => {
    expect(outcome?.bytes).toEqual({ key: 'img_1.png', size: 3, stream: false, type: 'image/png' })
    expect(outcome?.unmeasured).toEqual({
      key: 'inbound/ws_1/in_1/att_1_0',
      size: SIZE,
      stream: false,
      type: 'application/pdf',
    })
  })

  test('the runtime takes the way the link is asked: no redirect followed, and never a private address', () => {
    expect(outcome?.refused).toBe('refused')
    expect(outcome?.private).toBe('address')
    expect(outcome?.asked.length).toBeGreaterThan(0)
    for (const asked of outcome?.asked ?? []) {
      expect(asked).toMatch(/^GET \/[a-z]+ manual file-copy\/1$/)
    }
    expect(outcome?.asked.some((asked) => asked.includes('/file'))).toBe(false)
  })
})
