import { afterAll, describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { ADMIN_ACCESS_APPLICATION, ADMIN_ACCESS_KEYS } from '#api/constants/admin-access'
import { ADMIN_API_PATHS } from '#api/constants/admin-api-paths'
import { ADMIN_WORKER_NAME } from '#api/constants/admin'
import { ADMIN_ACCESS, ADMIN_ERROR_CODES } from '#api/constants/admin-contract'
import { DASHBOARD_WORKER_HEADER } from '#api/constants/dashboard'
import { SignJWT, exportJWK, generateKeyPair } from 'jose'
import type { KeyLike } from 'jose'
import { createRequire } from 'node:module'
import { join as joinPath } from 'node:path'
import { tmpdir } from 'node:os'

interface KeyRead {
  url: string
  redirect: string
  mode: string
}

interface WholeAnswer {
  status: number
  mark: string | null
  worker: string | null
  origin: string | null
  code: string | null
}

interface WholeOutcome {
  none: WholeAnswer
  valid: WholeAnswer
  forged: WholeAnswer
  session: WholeAnswer
  lineBreak: WholeAnswer
  preflight: WholeAnswer
  loopbackHosted: WholeAnswer[]
  loopbackLocal: WholeAnswer[]
}

interface Outcome {
  valid: string | null
  none: string | null
  forged: string | null
  redirected: string | null
  down: string | null
  recovered: string | null
  reads: KeyRead[]
}

const API_ROOT = joinPath(import.meta.dir, '..')
const PANEL = 'https://adm.example.test'
const API = 'https://api-adm.example.test'
const RESULT_MARK = 'ADMIN_ACCESS_WORKERD_RESULT '
const WHOLE_MARK = 'ADMIN_WORKER_WORKERD_RESULT '
const STAND_IN_HOST = 'stand-in.test'
const LOCAL_API = 'http://localhost:4444'
const LOOPBACK_PANELS = [
  'http://localhost:3333',
  'http://127.1:3333',
  'http://LOCALHOST',
  'http://0x7f.0.0.1',
  'http://user@localhost',
  'http://[0:0:0:0:0:0:0:1]:3333',
]
const ELSEWHERE = 'https://elsewhere.test/keys'
const TEAM_KID = 'team-key'
const ALG = ADMIN_ACCESS_KEYS.ALGORITHM

const workerdBinary = (): string => {
  const fromApi = createRequire(joinPath(API_ROOT, 'package.json'))
  const fromWrangler = createRequire(fromApi.resolve('wrangler/package.json'))
  const fromMiniflare = createRequire(fromWrangler.resolve('miniflare'))
  return (fromMiniflare('workerd') as { default: string }).default
}

const configured = readFileSync(joinPath(API_ROOT, 'wrangler.admin.jsonc'), 'utf8')
const compatibilityDate = /"compatibility_date":\s*"([^"]+)"/.exec(configured)?.[1] ?? ''
const compatibilityFlags = (/"compatibility_flags":\s*\[([^\]]*)\]/.exec(configured)?.[1] ?? '')
  .split(',')
  .map((flag) => flag.trim())
  .filter(Boolean)

const team = await generateKeyPair(ALG, { extractable: true })
const foreign = await generateKeyPair(ALG, { extractable: true })
const published = {
  keys: [{ ...(await exportJWK(team.publicKey)), kid: TEAM_KID, alg: ALG, use: 'sig' }],
}

const tokenFrom = async (key: KeyLike): Promise<string> =>
  new SignJWT({ type: ADMIN_ACCESS_APPLICATION.TOKEN_TYPE, email: 'admin@example.test' })
    .setProtectedHeader({ alg: ALG, kid: TEAM_KID })
    .setIssuer(ADMIN_ACCESS_APPLICATION.TEAM_URL)
    .setAudience([ADMIN_ACCESS_APPLICATION.AUDIENCE])
    .setIssuedAt()
    .setExpirationTime('10m')
    .sign(key)

const VALID = await tokenFrom(team.privateKey)
const FORGED = await tokenFrom(foreign.privateKey)

const work = mkdtempSync(joinPath(tmpdir(), 'admin-access-workerd-'))

const entry = `import { adminAccessRefusal } from ${JSON.stringify(joinPath(API_ROOT, 'src/lib/admin/access.ts'))}
import { forgetAdminAccessKeys } from ${JSON.stringify(joinPath(API_ROOT, 'src/lib/admin/access-keys.ts'))}

const ask = (token) =>
  adminAccessRefusal(
    new Request(${JSON.stringify(`${API}${ADMIN_API_PATHS.SESSION}`)}, {
      headers: token ? { ${JSON.stringify(ADMIN_ACCESS_APPLICATION.TOKEN_HEADER)}: token } : {},
    }),
    ${JSON.stringify(PANEL)},
  )

const answerWith = async (mode) => {
  forgetAdminAccessKeys()
  await fetch('https://${STAND_IN_HOST}/mode/' + mode)
}

export default {
  async test() {
    await answerWith('keys')
    const valid = await ask(${JSON.stringify(VALID)})
    const none = await ask(null)
    const forged = await ask(${JSON.stringify(FORGED)})
    await answerWith('redirect')
    const redirected = await ask(${JSON.stringify(VALID)})
    await answerWith('down')
    const down = await ask(${JSON.stringify(VALID)})
    await answerWith('keys')
    const recovered = await ask(${JSON.stringify(VALID)})
    const reads = await (await fetch('https://${STAND_IN_HOST}/reads')).json()
    console.log(${JSON.stringify(RESULT_MARK)} + JSON.stringify({ valid, none, forged, redirected, down, recovered, reads }))
  },
}
`

const wholeEntry = `import worker from ${JSON.stringify(joinPath(API_ROOT, 'src/workers/admin.ts'))}

const env = { ADMIN_APP_URL: ${JSON.stringify(PANEL)}, ADMIN_API_URL: ${JSON.stringify(API)} }
const context = { waitUntil() {}, passThroughOnException() {} }

const ask = (path, init) => askAt(env, ${JSON.stringify(API)} + path, init)

const askAt = async (settings, address, init) => {
  const response = await worker.fetch(new Request(address, init), settings, context)
  const body = await response.json().catch(() => null)
  return {
    status: response.status,
    mark: response.headers.get(${JSON.stringify(ADMIN_ACCESS.MARK_HEADER)}),
    worker: response.headers.get(${JSON.stringify(DASHBOARD_WORKER_HEADER)}),
    origin: response.headers.get('access-control-allow-origin'),
    code: body && body.error ? body.error.code : null,
  }
}

const withToken = (token) => ({
  headers: {
    ${JSON.stringify(ADMIN_ACCESS_APPLICATION.TOKEN_HEADER)}: token,
    origin: ${JSON.stringify(PANEL)},
    ${JSON.stringify(ADMIN_ACCESS.REQUESTED_WITH_HEADER)}: ${JSON.stringify(ADMIN_ACCESS.REQUESTED_WITH_VALUE)},
  },
})

export default {
  async test() {
    await fetch('https://${STAND_IN_HOST}/mode/keys')
    const none = await ask(${JSON.stringify(ADMIN_API_PATHS.HEALTH)})
    const valid = await ask(${JSON.stringify(ADMIN_API_PATHS.HEALTH)}, withToken(${JSON.stringify(VALID)}))
    const forged = await ask(${JSON.stringify(ADMIN_API_PATHS.HEALTH)}, withToken(${JSON.stringify(FORGED)}))
    const session = await ask(${JSON.stringify(ADMIN_API_PATHS.SESSION)}, withToken(${JSON.stringify(VALID)}))
    const lineBreak = await ask('/%0A')
    const preflight = await ask(${JSON.stringify(ADMIN_API_PATHS.SESSION)}, {
      method: 'OPTIONS',
      headers: { origin: ${JSON.stringify(PANEL)}, 'access-control-request-method': 'POST' },
    })
    const loopbackHosted = []
    const loopbackLocal = []
    for (const panel of ${JSON.stringify(LOOPBACK_PANELS)}) {
      const settings = { ADMIN_APP_URL: panel, ADMIN_API_URL: ${JSON.stringify(API)} }
      loopbackHosted.push(await askAt(settings, ${JSON.stringify(`${API}${ADMIN_API_PATHS.HEALTH}`)}))
      loopbackLocal.push(
        await askAt(settings, ${JSON.stringify(`${LOCAL_API}${ADMIN_API_PATHS.HEALTH}`)}, {
          headers: {
            origin: new URL(panel).origin,
            ${JSON.stringify(ADMIN_ACCESS.REQUESTED_WITH_HEADER)}: ${JSON.stringify(ADMIN_ACCESS.REQUESTED_WITH_VALUE)},
          },
        }),
      )
    }
    console.log(${JSON.stringify(WHOLE_MARK)} + JSON.stringify({ none, valid, forged, session, lineBreak, preflight, loopbackHosted, loopbackLocal }))
  },
}
`

const standIn = `let mode = 'keys'
const reads = []
const keys = ${JSON.stringify(published)}

export default {
  async fetch(request) {
    const url = new URL(request.url)
    if (url.hostname === ${JSON.stringify(STAND_IN_HOST)}) {
      if (!url.pathname.startsWith('/mode/')) return Response.json(reads)
      mode = url.pathname.slice('/mode/'.length)
      return new Response('ok')
    }
    reads.push({ url: request.url, redirect: request.redirect, mode })
    if (request.url === ${JSON.stringify(ELSEWHERE)}) return Response.json(keys)
    if (mode === 'redirect') {
      return new Response(null, { status: 302, headers: { location: ${JSON.stringify(ELSEWHERE)} } })
    }
    if (mode === 'down') return new Response('down', { status: 500 })
    return Response.json(keys)
  },
}
`

const config = `using Workerd = import "/workerd/workerd.capnp";
const unitTests :Workerd.Config = (
  services = [
    ( name = "check", worker = .check ),
    ( name = "whole", worker = .whole ),
    ( name = "team", worker = .team ),
  ],
);
const whole :Workerd.Worker = (
  modules = [( name = "worker", esModule = embed "whole.js" )],
  compatibilityDate = "${compatibilityDate}",
  compatibilityFlags = [${compatibilityFlags.join(', ')}],
  globalOutbound = "team",
);
const check :Workerd.Worker = (
  modules = [( name = "worker", esModule = embed "check.js" )],
  compatibilityDate = "${compatibilityDate}",
  compatibilityFlags = [${compatibilityFlags.join(', ')}],
  globalOutbound = "team",
);
const team :Workerd.Worker = (
  modules = [( name = "worker", esModule = embed "team.js" )],
  compatibilityDate = "${compatibilityDate}",
);
`

writeFileSync(joinPath(work, 'entry.js'), entry)
writeFileSync(joinPath(work, 'whole-entry.js'), wholeEntry)
writeFileSync(joinPath(work, 'team.js'), standIn)
writeFileSync(joinPath(work, 'config.capnp'), config)

const bundled = (source: string, bundle: string) =>
  Bun.spawnSync(
    [
      process.execPath,
      'build',
      joinPath(work, source),
      `--outfile=${joinPath(work, bundle)}`,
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

const built = bundled('entry.js', 'check.js')
const builtWhole = bundled('whole-entry.js', 'whole.js')

const ran = built.success && builtWhole.success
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
const wholeLine = output.split('\n').find((entry) => entry.includes(WHOLE_MARK))
const whole: WholeOutcome | null = wholeLine
  ? (JSON.parse(wholeLine.slice(wholeLine.indexOf(WHOLE_MARK) + WHOLE_MARK.length)) as WholeOutcome)
  : null

afterAll(() => {
  rmSync(work, { recursive: true, force: true })
})

describe("the Access check in Cloudflare's own runtime", () => {
  test('the check is bundled as the Worker bundles it and runs in workerd', () => {
    expect(compatibilityDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(built.stderr.toString()).not.toContain('error')
    expect(built.success).toBe(true)
    expect(ran?.exitCode).toBe(0)
    expect(outcome).not.toBeNull()
  })

  test('a token Access signed for the application passes, and the keys are read once', () => {
    expect(outcome?.valid).toBeNull()
    expect(outcome?.reads.filter((read) => read.mode === 'keys')).toHaveLength(2)
  })

  test('no token and a token signed by another key are refused', () => {
    expect(outcome?.none).toBe(ADMIN_ERROR_CODES.ADMIN_ACCESS_REQUIRED)
    expect(outcome?.forged).toBe(ADMIN_ERROR_CODES.ADMIN_ACCESS_REQUIRED)
  })

  test('the runtime takes the way the keys are read, and a redirect is not followed', () => {
    expect(outcome?.redirected).toBe(ADMIN_ERROR_CODES.ADMIN_ACCESS_UNAVAILABLE)
    for (const read of outcome?.reads ?? []) {
      expect(read.url).toBe(ADMIN_ACCESS_KEYS.URL)
      expect(read.redirect).toBe('manual')
    }
    expect(outcome?.reads.map((read) => read.mode)).toEqual(['keys', 'redirect', 'down', 'keys'])
  })

  test('keys that cannot be read answer unavailable, and the check recovers when they can', () => {
    expect(outcome?.down).toBe(ADMIN_ERROR_CODES.ADMIN_ACCESS_UNAVAILABLE)
    expect(outcome?.recovered).toBeNull()
  })
})

describe("the whole admin Worker in Cloudflare's own runtime", () => {
  test('the Worker is bundled from its entry and answers in workerd', () => {
    expect(builtWhole.stderr.toString()).not.toContain('error')
    expect(builtWhole.success).toBe(true)
    expect(whole).not.toBeNull()
  })

  test('no token and a forged token are refused, marked, by this Worker', () => {
    for (const answer of [whole?.none, whole?.forged, whole?.lineBreak]) {
      expect(answer).toEqual({
        status: 403,
        mark: ADMIN_ACCESS.REFUSED_VALUE,
        worker: ADMIN_WORKER_NAME,
        origin: answer === whole?.forged ? PANEL : null,
        code: ADMIN_ERROR_CODES.ADMIN_ACCESS_REQUIRED,
      })
    }
  })

  test('a valid token passes, and with no database sign-in says it is off', () => {
    expect(whole?.valid).toEqual({
      status: 200,
      mark: ADMIN_ACCESS.PASSED_VALUE,
      worker: ADMIN_WORKER_NAME,
      origin: PANEL,
      code: null,
    })
    expect(whole?.session).toEqual({
      status: 503,
      mark: ADMIN_ACCESS.PASSED_VALUE,
      worker: ADMIN_WORKER_NAME,
      origin: PANEL,
      code: ADMIN_ERROR_CODES.ADMIN_SIGN_IN_OFF,
    })
  })

  test('a loopback panel address opens the Worker only to a request that is itself on a loopback host', () => {
    expect(whole?.loopbackHosted).toHaveLength(LOOPBACK_PANELS.length)
    for (const answer of whole?.loopbackHosted ?? []) {
      expect(answer).toEqual({
        status: 403,
        mark: ADMIN_ACCESS.REFUSED_VALUE,
        worker: ADMIN_WORKER_NAME,
        origin: null,
        code: ADMIN_ERROR_CODES.ADMIN_ACCESS_REQUIRED,
      })
    }
    expect(whole?.loopbackLocal).toHaveLength(LOOPBACK_PANELS.length)
    for (const answer of whole?.loopbackLocal ?? []) {
      expect(answer).toMatchObject({ status: 200, mark: ADMIN_ACCESS.PASSED_VALUE, code: null })
    }
  })

  test('a preflight from the panel is answered by the Worker without a token', () => {
    expect(whole?.preflight).toEqual({
      status: 204,
      mark: null,
      worker: ADMIN_WORKER_NAME,
      origin: PANEL,
      code: null,
    })
  })
})
