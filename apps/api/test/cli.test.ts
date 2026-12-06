import { afterAll, describe, expect, test } from 'bun:test'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { methodHelpOf } from '@open-send/cli/help'
import { runCli } from '@open-send/cli/run'
import {
  CLI_BIN,
  CLI_COMMANDS,
  CLI_CONFIG_FOLDER,
  CLI_CONFIG_NAME,
  CLI_EXIT_CODES,
  CLI_EXITS,
  CLI_GLOBAL_SWITCHES,
  CLI_GLOBAL_VALUES,
  CLI_PACKAGE,
  CLI_VERSION,
} from '@open-send/cli/constants/cli'
import { CLI_EXIT_LINES } from '@open-send/cli/constants/cli-copy'
import { CLI_MCP_CLIENTS } from '@open-send/cli/constants/cli-mcp'
import { OPENSEND_INPUTS } from '@open-send/sdk/constants/inputs.generated'
import { OPENSEND_METHODS } from '@open-send/sdk/constants/methods.generated'
import { API_PATHS } from '#api/constants/api-paths'
import { APP_PATHS } from '#api/constants/app-paths'
import { fillPath, openApiPath } from '#api/constants/paths'
import {
  PRODUCT_API_URL,
  PRODUCT_DOMAIN,
  PRODUCT_KEY_PREFIX,
  PRODUCT_NAME,
  PRODUCT_SITE_URL,
  PRODUCT_SLUG,
} from '#api/constants/product-config'
import { valuesOf } from '#api/constants/sets'
import { dashboardToolName } from '#api/lib/dashboard/catalog'
import { docsResourceId } from '#api/lib/dashboard/docs-reference'
import { dashboardToolMethods } from '#api/lib/dashboard/methods'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import type { DashboardEnv } from '#api/types/interfaces/dashboard'

const ORIGIN = 'https://api.opensend.test'
const HOMES = mkdtempSync(join(tmpdir(), 'opensend-cli-tests-'))

afterAll(() => rmSync(HOMES, { recursive: true, force: true }))
const APP = 'https://app.opensend.test'
const ENV: DashboardEnv = { DASHBOARD_DEMO: 'on', COOKIE_DOMAIN: 'localhost' }

const served = async () => {
  const store = memoryDashboardStore(demoSeed(Date.now()))
  const ports = {
    ...dashboardPorts(),
    sign: (value: string) => signedWith('a-test-secret-that-is-long-enough-for-signing', value),
    appUrl: APP,
  }
  const app = dashboardGroupApp({ store: () => store, ports: () => ports, auth: () => null, platform: () => null })
  const seen: Request[] = []
  const fetcher = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init)
    seen.push(request.clone())
    return app.fetch(request, ENV)
  }) as typeof fetch
  const made = async (access: string) => {
    const answer = await app.fetch(
      new Request(`${ORIGIN}${API_PATHS.DASHBOARD_API_KEYS}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: `A ${access} key`, access }),
      }),
      ENV,
    )
    return ((await answer.json()) as { token: string }).token
  }
  const key = await made('full')
  const browser = (allow: boolean) => async (url: string) => {
    const authorized = await fetcher(url, { redirect: 'manual' })
    const request = new URL(authorized.headers.get('location') ?? '').searchParams.get('request')
    const decided = await fetcher(`${ORIGIN}${API_PATHS.DASHBOARD_OAUTH_DECISION}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: APP },
      body: JSON.stringify({ request, workspaceId: 'ws_demo', access: 'full', allow }),
    })
    const { redirect } = (await decided.json()) as { redirect: string }
    await fetch(redirect)
    return true
  }
  return { fetcher, seen, key, made, store, browser }
}

type Setup = {
  env?: Record<string, string | undefined>
  tty?: boolean
  answer?: string
  secret?: string
  stdin?: string
  lines?: string[]
  home?: string
  openUrl?: (url: string) => Promise<boolean>
  self?: { command: string; args: string[] }
  columns?: number
}

const terminal = (fetcher: typeof fetch, setup: Setup = {}) => {
  const out: string[] = []
  const err: string[] = []
  const asked: string[] = []
  const home = setup.home ?? mkdtempSync(join(HOMES, 'home-'))
  const io = {
    out: (text: string) => void out.push(text),
    err: (text: string) => void err.push(text),
    env: setup.env ?? {},
    home,
    fetch: fetcher,
    tty: setup.tty ?? false,
    columns: setup.columns ?? 100,
    ...(setup.self ? { self: setup.self } : {}),
    ...(setup.answer === undefined
      ? {}
      : { ask: async (question: string) => (asked.push(question), setup.answer ?? '') }),
    ...(setup.secret === undefined
      ? {}
      : { askSecret: async (question: string) => (asked.push(question), setup.secret ?? '') }),
    read: async () => setup.stdin ?? '',
    machine: 'test-machine',
    sleep: async () => undefined,
    ...(setup.openUrl ? { openUrl: setup.openUrl } : {}),
    lines: async function* () {
      for (const line of setup.lines ?? []) yield line
    },
  }
  return { io, out, err, home, asked }
}

const keyed = (key: string) => ({ OPENSEND_API_KEY: key, OPENSEND_API_URL: ORIGIN })

const answering = (status: number, body: unknown = {}) =>
  (async () =>
    new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json', 'x-request-id': 'req_cli' },
    })) as unknown as typeof fetch

const kebab = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)

describe('the command line', () => {
  test('describes itself the same way to npm and to the MCP Registry, and its README is complete', () => {
    const root = join(import.meta.dir, '../../../packages/cli')
    const manifest = JSON.parse(readFileSync(join(root, 'prebuild/package.json'), 'utf8'))
    const server = JSON.parse(readFileSync(join(root, 'server.json'), 'utf8'))
    const readme = readFileSync(join(root, 'prebuild/README.md'), 'utf8')
    const registryName = `${PRODUCT_DOMAIN.split('.').reverse().join('.')}/${PRODUCT_SLUG}`
    expect(server.name).toBe(registryName)
    expect(manifest.mcpName).toBe(registryName)
    expect(server.version).toBe(CLI_VERSION)
    expect(server.packages[0].identifier).toBe(manifest.name)
    expect(server.packages[0].version).toBe(CLI_VERSION)
    expect(server.remotes[0].url).toBe(`${PRODUCT_API_URL}${API_PATHS.DASHBOARD_MCP}`)
    expect(manifest.files).toContain('LICENSE')
    expect(manifest.name).toBe(CLI_PACKAGE)
    for (const code of Object.values(CLI_EXITS)) expect(readme).toContain(`| ${code} |`)
    for (const client of CLI_MCP_CLIENTS) expect(readme).toContain(client.name)
    expect(readme.includes('\u2014')).toBe(false)
    expect(readme.split('\n')[0]).toBe('<p align="center">')
    expect(readme).toContain(`<img src="${PRODUCT_SITE_URL}${APP_PATHS.FAVICON_VECTOR}" alt="${PRODUCT_NAME}" width="68">`)
    expect(readme.split('\n')).toContain(`# ${CLI_PACKAGE}`)
    expect(readme).toContain(`${PRODUCT_SITE_URL}${fillPath(APP_PATHS.DOCS_TOPIC, { topic: 'commands' })}`)
    expect(readme).toContain('`--dry-run` prints the request')
    for (const text of [readme, manifest.description]) expect(text).not.toContain('Every action')
  })

  test('carries one version, in its constant and in both manifests', () => {
    const root = join(import.meta.dir, '../../../packages/cli')
    for (const manifest of ['package.json', 'prebuild/package.json']) {
      expect(JSON.parse(readFileSync(join(root, manifest), 'utf8')).version).toBe(CLI_VERSION)
    }
  })

  test('offers exactly the tools of the MCP server, and no field shadows a flag of its own', async () => {
    const commands = OPENSEND_METHODS.filter((method) => method.tool !== null)
    expect(commands.map((method) => method.tool).sort()).toEqual(dashboardToolMethods().map(dashboardToolName).sort())
    const own = new Set<string>([...CLI_GLOBAL_SWITCHES, ...CLI_GLOBAL_VALUES])
    const builtIn = new Set<string>(valuesOf(CLI_COMMANDS))
    for (const method of commands) {
      expect({ method: method.name, group: builtIn.has(kebab(method.namespace)) }).toEqual({ method: method.name, group: false })
      for (const field of OPENSEND_INPUTS[method.name] ?? []) {
        expect({ method: method.name, field: field.name, shadows: own.has(field.name) }).toEqual({ method: method.name, field: field.name, shadows: false })
      }
    }
    const listed = terminal(fetch)
    expect(await runCli(['commands', '--json'], listed.io)).toBe(CLI_EXITS.OK)
    expect(JSON.parse(listed.out[0]!)).toHaveLength(dashboardToolMethods().length)
    const closed = terminal(fetch)
    expect(await runCli(['workspace', 'close'], closed.io)).toBe(CLI_EXITS.USAGE)
    expect(closed.err[0]).toContain('workspace has no action close')
  })

  test('calls a method with typed flags, positional ids and the whole input as JSON', async () => {
    const { fetcher, key } = await served()
    const env = keyed(key)
    const listed = terminal(fetcher, { env })
    expect(await runCli(['domains', 'list', '--limit', '1'], listed.io)).toBe(0)
    expect(JSON.parse(listed.out[0]!).data).toHaveLength(1)

    const sending = terminal(fetcher, { env })
    const code = await runCli(
      ['emails', 'send', '--from', 'Acme <hello@mail.example.com>', '--to', 'ada@example.com,grace@example.com', '--subject=Hi there', '--text', 'Hello', '--tags', '{"kind":"cli"}'],
      sending.io,
    )
    expect({ code, err: sending.err }).toEqual({ code: 0, err: [] })
    const sent = JSON.parse(sending.out[0]!)
    expect(sent).toMatchObject({ to: ['ada@example.com', 'grace@example.com'], subject: 'Hi there', tags: { kind: 'cli' } })

    const one = terminal(fetcher, { env })
    expect(await runCli(['emails', 'get', sent.id], one.io)).toBe(0)
    expect(JSON.parse(one.out[0]!).id).toBe(sent.id)

    const whole = terminal(fetcher, { env })
    expect(await runCli(['api-keys', 'create', '--input', '{"name":"From JSON","access":"sending"}', '--name', 'From a flag'], whole.io)).toBe(0)
    expect(JSON.parse(whole.out[0]!)).toMatchObject({ name: 'From a flag', access: 'sending' })
    expect(JSON.parse(whole.out[0]!).token.startsWith(PRODUCT_KEY_PREFIX)).toBe(true)

    const file = join(mkdtempSync(join(HOMES, 'input-')), 'key.json')
    writeFileSync(file, '{"name":"From a file","access":"sending"}')
    const fromFile = terminal(fetcher, { env })
    expect(await runCli(['api-keys', 'create', '--input', `@${file}`], fromFile.io)).toBe(0)
    expect(JSON.parse(fromFile.out[0]!).name).toBe('From a file')

    const piped = terminal(fetcher, { env, stdin: '{"name":"From a pipe","access":"sending"}' })
    expect(await runCli(['api-keys', 'create', '--input', '-'], piped.io)).toBe(0)
    expect(JSON.parse(piped.out[0]!).name).toBe('From a pipe')

    const joined = terminal(fetcher, { env })
    expect(await runCli(['audiences', 'join', 'aud_1', 'con_2', '--dry-run'], joined.io)).toBe(0)
    expect(JSON.parse(joined.out[0]!)).toEqual({ verb: 'POST', url: `${ORIGIN}/v1/audiences/aud_1/contacts/con_2`, body: {} })
  })

  test('takes a switch alone or with =false, and never as the next word', async () => {
    const { fetcher, key, seen } = await served()
    const env = keyed(key)
    const before = seen.length
    const off = terminal(fetcher, { env })
    expect(await runCli(['domains', 'update', 'dom_1', '--click-tracking=false', '--open-tracking', '--dry-run'], off.io)).toBe(0)
    expect(JSON.parse(off.out[0]!).body).toEqual({ clickTracking: false, openTracking: true })
    const swallowed = terminal(fetcher, { env })
    expect(await runCli(['domains', 'update', 'dom_1', '--click-tracking', 'false'], swallowed.io)).toBe(CLI_EXITS.USAGE)
    expect(swallowed.err[0]).toContain('does not take false')
    const after = terminal(fetcher, { env })
    expect(await runCli(['domains', 'get', '--', '--odd-id', '--dry-run'], after.io)).toBe(CLI_EXITS.USAGE)
    expect(after.err[0]).toContain('does not take --dry-run')
    expect(seen.length).toBe(before)
  })

  test('asks before it removes anything, and refuses without a terminal unless --yes is given', async () => {
    const { fetcher, key } = await served()
    const env = keyed(key)
    const created = terminal(fetcher, { env })
    await runCli(['api-keys', 'create', '--name', 'Doomed', '--access', 'sending'], created.io)
    const doomed = JSON.parse(created.out[0]!).id as string
    const exists = async () => {
      const keys = terminal(fetcher, { env })
      await runCli(['api-keys', 'list', '--limit', '100'], keys.io)
      return JSON.parse(keys.out[0]!).data.some((one: { id: string }) => one.id === doomed)
    }

    const piped = terminal(fetcher, { env })
    expect(await runCli(['api-keys', 'remove', doomed], piped.io)).toBe(CLI_EXITS.UNCONFIRMED)
    expect(piped.err[0]).toContain('--yes')
    const declined = terminal(fetcher, { env, answer: 'n' })
    expect(await runCli(['api-keys', 'remove', doomed], declined.io)).toBe(CLI_EXITS.UNCONFIRMED)
    expect(declined.asked[0]).toContain(`Revoke API key ${doomed}?`)
    const quiet = terminal(fetcher, { env, answer: 'y' })
    expect(await runCli(['api-keys', 'remove', doomed, '--no-input'], quiet.io)).toBe(CLI_EXITS.UNCONFIRMED)
    expect(quiet.asked).toHaveLength(0)
    expect(await exists()).toBe(true)

    const agreed = terminal(fetcher, { env, answer: 'y', tty: true })
    expect(await runCli(['api-keys', 'remove', doomed], agreed.io)).toBe(0)
    expect(agreed.out[0]).toBe(`Removed ${doomed}.`)
    expect(await exists()).toBe(false)

    const second = terminal(fetcher, { env })
    await runCli(['api-keys', 'create', '--name', 'Doomed too', '--access', 'sending'], second.io)
    const forced = terminal(fetcher, { env })
    expect(await runCli(['api-keys', 'remove', JSON.parse(second.out[0]!).id, '-y'], forced.io)).toBe(0)
    expect(JSON.parse(forced.out[0]!).deleted).toBe(true)
  })

  test('prints the request with --dry-run and sends nothing, signed in or not', async () => {
    const { fetcher, key, seen } = await served()
    const before = seen.length
    const signedIn = terminal(fetcher, { env: keyed(key) })
    expect(await runCli(['emails', 'send', '--to', 'ada@example.com', '--subject', 'Hi', '--text', 'Hello', '--dry-run'], signedIn.io)).toBe(0)
    expect(JSON.parse(signedIn.out[0]!)).toEqual({
      verb: 'POST',
      url: `${ORIGIN}${API_PATHS.DASHBOARD_EMAILS}`,
      body: { to: ['ada@example.com'], subject: 'Hi', text: 'Hello' },
    })
    const signedOut = terminal(fetcher, { tty: true })
    expect(await runCli(['domains', 'list', '--limit', '5', '--dry-run'], signedOut.io)).toBe(0)
    expect(signedOut.out[0]).toBe(`GET ${PRODUCT_API_URL}${API_PATHS.DASHBOARD_DOMAINS}?limit=5`)
    expect(seen.length).toBe(before)
  })

  test('reads every page with --all, and stops at --max', async () => {
    const { fetcher, key, seen } = await served()
    const env = keyed(key)
    const whole = terminal(fetcher, { env })
    await runCli(['emails', 'list', '--limit', '100'], whole.io)
    const every = JSON.parse(whole.out[0]!).data as Array<{ id: string }>
    expect(every.length).toBeGreaterThan(2)

    const before = seen.length
    const paged = terminal(fetcher, { env })
    expect(await runCli(['emails', 'list', '--limit', '1', '--all'], paged.io)).toBe(0)
    const answer = JSON.parse(paged.out[0]!)
    expect(answer.data.map((email: { id: string }) => email.id)).toEqual(every.map((email) => email.id))
    expect(answer.hasMore).toBe(false)
    expect(seen.length - before).toBe(every.length)
    expect(new URL(seen.at(-1)!.url).searchParams.get('after')).toBe(every.at(-2)!.id)

    const capped = terminal(fetcher, { env })
    expect(await runCli(['emails', 'list', '--all', '--max', '2'], capped.io)).toBe(0)
    expect(JSON.parse(capped.out[0]!).data).toHaveLength(2)
    expect(JSON.parse(capped.out[0]!).hasMore).toBe(true)
    expect(new URL(seen.at(-1)!.url).searchParams.get('limit')).toBe('100')
  })

  test('prints a table or fields on a terminal, and JSON everywhere else', async () => {
    const { fetcher, key } = await served()
    const env = keyed(key)
    const table = terminal(fetcher, { env, tty: true })
    expect(await runCli(['domains', 'list'], table.io)).toBe(0)
    const [head, ...rows] = table.out[0]!.split('\n')
    expect(head).toStartWith('ID')
    expect(head).toContain('NAME')
    expect(rows.length).toBeGreaterThan(0)
    expect(rows[0]).toStartWith('dom_')
    expect(Math.max(...table.out[0]!.split('\n').map((line) => line.length))).toBeLessThanOrEqual(100)

    const domain = rows[0]!.split(' ')[0]!
    const fields = terminal(fetcher, { env, tty: true })
    expect(await runCli(['domains', 'get', domain], fields.io)).toBe(0)
    expect(fields.out[0]).toContain(`id `)
    expect(fields.out[0]).toContain(domain)
    expect(fields.out[0]).not.toContain('{\n')

    const piped = terminal(fetcher, { env })
    expect(await runCli(['domains', 'get', domain], piped.io)).toBe(0)
    expect(JSON.parse(piped.out[0]!).id).toBe(domain)
    const forced = terminal(fetcher, { env, tty: true })
    expect(await runCli(['domains', 'get', domain, '--json'], forced.io)).toBe(0)
    expect(JSON.parse(forced.out[0]!).id).toBe(domain)
  })

  test('ends with an exit code that says what went wrong, on the error stream', async () => {
    const { fetcher, key } = await served()
    const env = keyed(key)
    const cases: Array<[string[], number, string]> = [
      [['emails', 'send', '--colour', 'red'], CLI_EXITS.USAGE, 'takes no --colour'],
      [['domains', 'list', '--limit', 'many'], CLI_EXITS.USAGE, '--limit takes a number'],
      [['emails', 'send', '--tags', 'nope'], CLI_EXITS.USAGE, '--tags takes JSON'],
      [['emails', 'send', '--from'], CLI_EXITS.USAGE, '--from needs a value'],
      [['nothing', 'here'], CLI_EXITS.USAGE, 'There is no command nothing'],
      [['emails', 'vanish'], CLI_EXITS.USAGE, 'emails has no action vanish'],
      [['domains', 'get'], CLI_EXITS.USAGE, 'needs <id>'],
      [['domains', 'get', 'dom_1', 'dom_2'], CLI_EXITS.USAGE, 'does not take dom_2'],
      [['domains', 'list', '--input', '[1]'], CLI_EXITS.USAGE, '--input takes one JSON object'],
      [['domains', 'list', '--all', '--max', '0'], CLI_EXITS.USAGE, '--max takes a number'],
      [['domains', 'get', 'dom_nothing'], CLI_EXITS.NOT_FOUND, 'status 404'],
    ]
    for (const [argv, exit, said] of cases) {
      const { io, out, err } = terminal(fetcher, { env })
      expect({ argv, exit: await runCli(argv, io) }).toEqual({ argv, exit })
      expect(out).toHaveLength(0)
      expect(err.join('\n')).toContain(said)
    }
    const signedOut = terminal(fetcher)
    expect(await runCli(['domains', 'list'], signedOut.io)).toBe(CLI_EXITS.AUTH)
    expect(signedOut.err[0]).toContain('Not signed in')
    const refused = terminal(fetcher, { env: keyed(`${PRODUCT_KEY_PREFIX}not_a_key`) })
    expect(await runCli(['domains', 'list'], refused.io)).toBe(CLI_EXITS.AUTH)

    const statuses: Array<[number, number]> = [[429, CLI_EXITS.LIMITED], [500, CLI_EXITS.UNREACHABLE], [409, CLI_EXITS.FAILED]]
    for (const [status, exit] of statuses) {
      const run = terminal(answering(status, { error: { message: `Answered ${status}`, code: 'refused' } }), { env })
      expect(await runCli(['domains', 'list'], run.io)).toBe(exit)
      expect(run.err.join('\n')).toContain(`Answered ${status}`)
      expect(run.err.join('\n')).toContain('request req_cli')
    }
    const down = terminal((async () => { throw new TypeError('offline') }) as unknown as typeof fetch, { env })
    expect(await runCli(['domains', 'list'], down.io)).toBe(CLI_EXITS.UNREACHABLE)

    const json = terminal(fetcher, { env })
    expect(await runCli(['domains', 'get', 'dom_nothing', '--json'], json.io)).toBe(CLI_EXITS.NOT_FOUND)
    expect(JSON.parse(json.err[0]!).error).toMatchObject({ code: 'not_found', status: 404 })
  })

  test('signs in from a pipe or a hidden prompt, keeps profiles only its owner can read, and signs out', async () => {
    const { fetcher, key, made } = await served()
    const { io, out, home } = terminal(fetcher, { stdin: `${key}\n` })
    expect(await runCli(['login', '--with-token', '--api-url', `${ORIGIN}/`], io)).toBe(0)
    const path = join(home, '.config', 'opensend', 'config.json')
    const signedIn = JSON.parse(out[0]!)
    expect(signedIn).toMatchObject({ profile: 'default', address: ORIGIN, saved: path })
    expect(typeof signedIn.workspace).toBe('string')
    expect(JSON.parse(readFileSync(path, 'utf8'))).toEqual({
      active: 'default',
      profiles: { default: { apiKey: key, baseUrl: ORIGIN, workspace: signedIn.workspace } },
    })
    expect(statSync(path).mode & 0o777).toBe(0o600)

    const run = async (argv: string[], setup: Setup = {}) => {
      const shell = terminal(fetcher, { home, ...setup })
      const code = await runCli(argv, shell.io)
      return { code, answer: shell.out[0] ? JSON.parse(shell.out[0]) : null, err: shell.err }
    }
    expect((await run(['whoami'])).answer).toEqual({
      profile: 'default',
      source: 'profile',
      address: ORIGIN,
      kind: 'key',
      workspace: signedIn.workspace,
      role: null,
      email: null,
    })
    expect((await run(['domains', 'list'])).code).toBe(0)

    const other = await made('sending')
    expect((await run(['login', '--with-token', '--profile', 'ops', '--api-url', ORIGIN], { stdin: other })).code).toBe(0)
    expect((await run(['profile', 'list'])).answer.map((row: { profile: string; active: boolean }) => [row.profile, row.active])).toEqual([['default', false], ['ops', true]])
    expect((await run(['profile', 'use', 'default'])).code).toBe(0)
    expect((await run(['whoami'])).answer.profile).toBe('default')
    expect((await run(['whoami', '--profile', 'ops'])).answer.profile).toBe('ops')
    expect((await run(['whoami'], { env: keyed(other) })).answer.source).toBe('env')
    expect((await run(['whoami', '--profile', 'default'], { env: keyed(other) })).answer.source).toBe('profile')
    expect((await run(['whoami', '--profile', 'nobody'])).err[0]).toContain('There is no profile nobody')

    expect((await run(['logout', '--profile', 'ops'])).answer).toEqual({ profile: 'ops', removed: true, active: 'default' })
    expect((await run(['logout'])).code).toBe(0)
    const gone = await run(['domains', 'list'])
    expect(gone.code).toBe(CLI_EXITS.AUTH)
    expect(gone.err[0]).toContain('Not signed in')

    const prompted = terminal(fetcher, { secret: key })
    expect(await runCli(['login', '--with-token', '--api-url', ORIGIN], prompted.io)).toBe(0)
    expect(prompted.err[0]).toContain(`${ORIGIN}${APP_PATHS.DASHBOARD_API_KEYS}`)
    expect(prompted.err[0]).toContain('not shown as you type')
    expect(prompted.asked).toEqual(['API key: '])

    const wrong = terminal(fetcher, { stdin: `${PRODUCT_KEY_PREFIX}not_a_key` })
    expect(await runCli(['login', '--with-token', '--api-url', ORIGIN], wrong.io)).toBe(CLI_EXITS.AUTH)
    const blind = terminal(fetcher)
    expect(await runCli(['login'], blind.io)).toBe(CLI_EXITS.USAGE)
    expect(blind.err[0]).toContain('--with-token')

    writeFileSync(path, '{ not json')
    const broken = await run(['whoami'])
    expect(broken.code).toBe(CLI_EXITS.FAILED)
    expect(broken.err[0]).toContain('not valid JSON')
    expect((await run(['logout', '--all'])).code).toBe(0)
    expect(existsSync(path)).toBe(false)
  })

  test('signs in through the browser, and keeps the key the dashboard made for it', async () => {
    const { fetcher, browser, store } = await served()
    const opened: string[] = []
    const { io, out, err, home } = terminal(fetcher, {
      answer: '',
      openUrl: async (url) => {
        opened.push(url)
        return browser(true)(url)
      },
    })
    expect(await runCli(['login', '--api-url', ORIGIN, '--json'], io)).toBe(0)
    expect(opened).toHaveLength(1)
    expect(opened[0]!.startsWith(`${ORIGIN}${API_PATHS.DASHBOARD_OAUTH_AUTHORIZE}?`)).toBe(true)
    expect(err.join('\n')).toContain(opened[0]!)
    expect(JSON.parse(out[0]!)).toMatchObject({ profile: 'default', workspace: 'Acme Mail', address: ORIGIN })
    const keys = await store.list('api_keys', { workspaceId: 'ws_demo', limit: 100, offset: 0 } as never)
    expect(keys.rows.find((row) => row.name === 'OpenSend CLI on test-machine')).toMatchObject({ access: 'full' })

    const after = terminal(fetcher, { home })
    expect(await runCli(['whoami'], after.io)).toBe(0)
    expect(JSON.parse(after.out[0]!)).toMatchObject({ kind: 'key', workspace: 'Acme Mail' })

    const refused = terminal(fetcher, { answer: '', openUrl: browser(false) })
    expect(await runCli(['login', '--api-url', ORIGIN], refused.io)).toBe(CLI_EXITS.AUTH)
    expect(refused.err.join('\n')).toContain('access_denied')

    const manual = terminal(fetcher, { answer: '' })
    const running = runCli(['login', '--api-url', ORIGIN, '--no-browser', '--profile', 'manual'], manual.io)
    for (let tries = 0; tries < 100 && !manual.err.join('\n').includes(API_PATHS.DASHBOARD_OAUTH_AUTHORIZE); tries += 1) {
      await Bun.sleep(10)
    }
    const shown = manual.err.join('\n').split(/\s+/).find((word) => word.includes(API_PATHS.DASHBOARD_OAUTH_AUTHORIZE))!
    await browser(true)(shown)
    expect(await running).toBe(0)

    const scripted = terminal(fetcher)
    expect(await runCli(['login'], scripted.io)).toBe(CLI_EXITS.USAGE)
    expect(scripted.err[0]).toContain('--with-token')
    const help = terminal(fetcher, { answer: '' })
    expect(await runCli(['login', '--help'], help.io)).toBe(0)
    expect(help.out[0]).toContain('--no-browser')
  })

  test('waits for the answer that carries its own state, and cleans what the browser says', async () => {
    const { fetcher, browser } = await served()
    const authorizeOf = async (run: ReturnType<typeof terminal>) => {
      for (let tries = 0; tries < 100 && !run.err.join('\n').includes(API_PATHS.DASHBOARD_OAUTH_AUTHORIZE); tries += 1) {
        await Bun.sleep(10)
      }
      return run.err.join('\n').split(/\s+/).find((word) => word.includes(API_PATHS.DASHBOARD_OAUTH_AUTHORIZE))!
    }

    const patient = terminal(fetcher, { answer: '' })
    const waiting = runCli(['login', '--api-url', ORIGIN, '--no-browser', '--profile', 'patient'], patient.io)
    const shown = await authorizeOf(patient)
    const asked = new URL(shown).searchParams
    const callback = asked.get('redirect_uri')!
    const state = asked.get('state')!
    const near = `${state[0] === 'A' ? 'B' : 'A'}${state.slice(1)}`
    const stray = [
      `${callback}?error=${encodeURIComponent('\u001b]0;pwned\u0007')}`,
      `${callback}?state=wrong&error=access_denied`,
      `${callback}?state=${near}&error=access_denied`,
      `${callback}?state=${near}&code=stolen`,
      `${callback}?code=stolen`,
      `${new URL(callback).origin}/elsewhere?state=${state}&code=stolen`,
    ]
    for (const address of stray) expect((await fetch(address)).status).toBe(404)
    await browser(true)(shown)
    expect(await waiting).toBe(0)
    expect(patient.err.join('\n')).not.toContain('pwned')

    const denied = terminal(fetcher, { answer: '' })
    const refusing = runCli(['login', '--api-url', ORIGIN, '--no-browser', '--json'], denied.io)
    const page = new URL(await authorizeOf(denied)).searchParams
    const said = encodeURIComponent('\u001b]0;pwned\u0007access_denied‮')
    const answered = await fetch(`${page.get('redirect_uri')}?state=${page.get('state')}&error=${said}`)
    expect(answered.status).toBe(200)
    expect(await refusing).toBe(CLI_EXITS.AUTH)
    const message = JSON.parse(denied.err.at(-1)!).error.message as string
    expect(message).toContain('access_denied')
    for (const mark of ['\u001b', '\u0007', '‮']) expect(message).not.toContain(mark)
  })

  test('holds up against the cases a review found', async () => {
    const { fetcher, key, seen, made } = await served()
    const env = keyed(key)

    const home = mkdtempSync(join(HOMES, 'review-'))
    const signedIn = terminal(fetcher, { home, stdin: key })
    expect(await runCli(['login', '--with-token', '--api-url', ORIGIN], signedIn.io)).toBe(0)
    const path = join(home, '.config', 'opensend', 'config.json')
    const helpOnly = terminal(fetcher, { home })
    expect(await runCli(['logout', '--help'], helpOnly.io)).toBe(0)
    expect(helpOnly.out[0]).toContain('Usage: opensend logout')
    expect(existsSync(path)).toBe(true)
    const named = terminal(fetcher, { home })
    expect(await runCli(['help', 'logout'], named.io)).toBe(0)
    expect(named.out[0]).toContain('--all')
    const dry = terminal(fetcher, { home })
    expect(await runCli(['logout', '--all', '--dry-run'], dry.io)).toBe(CLI_EXITS.USAGE)
    expect(existsSync(path)).toBe(true)
    const serveDry = terminal(fetcher, { home, lines: [] })
    expect(await runCli(['mcp', 'serve', '--dry-run'], serveDry.io)).toBe(CLI_EXITS.USAGE)

    const before = seen.length
    const dots = terminal(fetcher, { env })
    expect(await runCli(['audiences', 'leave', '..', 'con_123', '--yes'], dots.io)).toBe(CLI_EXITS.USAGE)
    expect(dots.err[0]).toContain('cannot take . or ..')
    const swallowed = terminal(fetcher, { env })
    expect(await runCli(['emails', 'send', '--to', 'a@example.com', '--subject', '--dry-run'], swallowed.io)).toBe(CLI_EXITS.USAGE)
    expect(swallowed.err[0]).toContain('--subject needs a value')
    expect(seen.length).toBe(before)

    const quoted = terminal(fetcher, { env })
    await runCli(['emails', 'send', '--to', '"Doe, John" <j@example.com>,b@example.com', '--subject', 'Hi', '--text', 'Hello', '--dry-run'], quoted.io)
    expect(JSON.parse(quoted.out[0]!).body.to).toEqual(['"Doe, John" <j@example.com>', 'b@example.com'])

    const sneaky = answering(200, { object: 'list', data: [{ id: 'em_1', subject: '\u001b]0;pwned\u0007 hi‮' }], hasMore: false })
    const shown = terminal(sneaky, { env, tty: true })
    expect(await runCli(['emails', 'list'], shown.io)).toBe(0)
    expect(shown.out[0]).not.toContain('\u001b')
    expect(shown.out[0]).not.toContain('\u0007')
    expect(shown.out[0]).not.toContain('‮')
    const hostile = answering(400, { error: { message: '\u001b]0;pwned\u0007 Refused‮', code: 'bad\u001b[2J' } })
    const refusedText = terminal(hostile, { env })
    expect(await runCli(['domains', 'list'], refusedText.io)).toBe(CLI_EXITS.FAILED)
    expect(refusedText.err.join('\n')).toContain('Refused')
    for (const mark of ['\u001b', '\u0007', '‮']) expect(refusedText.err.join('\n')).not.toContain(mark)

    const whole = terminal(fetcher, { env })
    await runCli(['emails', 'list', '--limit', '100'], whole.io)
    const every = (JSON.parse(whole.out[0]!).data as Array<{ id: string }>).map((email) => email.id)
    const skipped = terminal(fetcher, { env })
    expect(await runCli(['emails', 'list', '--limit', '2', '--offset', '2', '--all'], skipped.io)).toBe(0)
    expect(JSON.parse(skipped.out[0]!).data.map((email: { id: string }) => email.id)).toEqual(every.slice(2))
    const older = terminal(fetcher, { env })
    expect(await runCli(['emails', 'list', '--before', every[0]!, '--limit', '2', '--all'], older.io)).toBe(0)
    const capped = terminal(fetcher, { env })
    expect(await runCli(['emails', 'list', '--max', '2'], capped.io)).toBe(0)
    expect(JSON.parse(capped.out[0]!)).toMatchObject({ hasMore: true })
    expect(JSON.parse(capped.out[0]!).data).toHaveLength(2)

    const doomed = terminal(fetcher, { env })
    await runCli(['api-keys', 'create', '--name', 'Raw doomed', '--access', 'sending'], doomed.io)
    const doomedId = JSON.parse(doomed.out[0]!).id as string
    const asked = terminal(fetcher, { env })
    expect(await runCli(['api', 'DELETE', `${API_PATHS.DASHBOARD_API_KEYS}/${doomedId}`], asked.io)).toBe(CLI_EXITS.UNCONFIRMED)
    const forced = terminal(fetcher, { env })
    expect(await runCli(['api', 'DELETE', `${API_PATHS.DASHBOARD_API_KEYS}/${doomedId}`, '--yes'], forced.io)).toBe(0)
    const merged = terminal(fetcher, { env })
    await runCli(['api', 'get', `${API_PATHS.DASHBOARD_DOMAINS}?limit=1&q=news`, '--input', '{"limit":2}', '--dry-run'], merged.io)
    const url = new URL(JSON.parse(merged.out[0]!).url)
    expect([url.pathname, url.searchParams.get('limit'), url.searchParams.get('q')]).toEqual([API_PATHS.DASHBOARD_DOMAINS, '2', 'news'])

    const tries: number[] = []
    const flaky = (async (input: RequestInfo | URL, init?: RequestInit) => {
      tries.push(tries.length)
      return tries.length === 1
        ? new Response('{}', { status: 503, headers: { 'retry-after': '1' } })
        : fetcher(input, init)
    }) as typeof fetch
    const retried = terminal(flaky, { env })
    expect(await runCli(['domains', 'list'], retried.io)).toBe(0)
    expect(tries).toHaveLength(2)

    const missing = terminal(fetcher, { home })
    expect(await runCli(['mcp', 'config', 'cursor', '--profile', 'staging'], missing.io)).toBe(CLI_EXITS.USAGE)
    const staging = terminal(fetcher, { home, stdin: await made('sending') })
    expect(await runCli(['login', '--with-token', '--profile', 'staging', '--api-url', ORIGIN], staging.io)).toBe(0)
    const setup = terminal(fetcher, { home })
    expect(await runCli(['mcp', 'config', 'cursor', '--profile', 'staging'], setup.io)).toBe(0)
    expect(JSON.parse(setup.out[0]!).mcpServers.opensend.args).toEqual(['mcp', 'serve', '--profile', 'staging'])
    const switched = terminal(fetcher, { home, tty: true })
    expect(await runCli(['logout'], switched.io)).toBe(0)
    expect(switched.out[0]).toContain('Commands now use profile default')

    const badName = terminal(fetcher, { home, stdin: key })
    expect(await runCli(['login', '--with-token', '--profile', '../x'], badName.io)).toBe(CLI_EXITS.USAGE)
    const prototype = terminal(fetcher, { home })
    expect(await runCli(['profile', 'use', 'constructor'], prototype.io)).toBe(CLI_EXITS.USAGE)
    const crowd = mkdtempSync(join(HOMES, 'crowd-'))
    const names = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6']
    const codes = await Promise.all(
      names.map((name) =>
        runCli(['login', '--with-token', '--profile', name, '--api-url', ORIGIN], terminal(fetcher, { home: crowd, stdin: key }).io),
      ),
    )
    expect(codes).toEqual(names.map(() => 0))
    const listed = terminal(fetcher, { home: crowd })
    await runCli(['profile', 'list'], listed.io)
    expect(JSON.parse(listed.out[0]!).map((row: { profile: string }) => row.profile).sort()).toEqual(names)

    const version = terminal(fetcher)
    expect(await runCli(['--json', '--version'], version.io)).toBe(0)
    expect(version.out).toEqual([CLI_VERSION])
    const jsonError = terminal(fetcher)
    expect(await runCli(['nothing', '--json=true'], jsonError.io)).toBe(CLI_EXITS.USAGE)
    expect(JSON.parse(jsonError.err[0]!).error.code).toBe('usage')
    const pipedHelp = terminal(fetcher)
    await runCli(['emails', 'send', '--help'], pipedHelp.io)
    expect(pipedHelp.out[0]).toContain('Usage: opensend emails send [flags]')
  })

  test('serves the MCP tools over standard input and output, with the key of the profile', async () => {
    const { fetcher, key } = await served()
    const lines = [
      JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } }),
      JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }),
      '',
      JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list' }),
      'not json',
    ]
    const bridge = terminal(fetcher, { env: keyed(key), lines })
    expect(await runCli(['mcp', 'serve'], bridge.io)).toBe(0)
    expect(bridge.out).toHaveLength(3)
    const answers = bridge.out.map((line) => JSON.parse(line))
    const [started, tools, broken] = [1, 2, null].map((id) => answers.find((answer) => answer.id === id))
    expect(started).toMatchObject({ id: 1, result: { protocolVersion: expect.any(String) } })
    expect(tools.result.tools).toHaveLength(dashboardToolMethods().length)
    expect(broken).toMatchObject({ id: null, error: { code: -32700 } })
    expect(bridge.err[0]).toContain(ORIGIN)

    const refused = terminal(fetcher, { env: keyed(`${PRODUCT_KEY_PREFIX}not_a_key`), lines: [JSON.stringify({ jsonrpc: '2.0', id: 7, method: 'tools/list' })] })
    expect(await runCli(['mcp', 'serve'], refused.io)).toBe(0)
    expect(JSON.parse(refused.out[0]!)).toMatchObject({ id: 7, error: { code: -32000, message: expect.any(String) } })

    const signedOut = terminal(fetcher, { lines })
    expect(await runCli(['mcp', 'serve'], signedOut.io)).toBe(CLI_EXITS.AUTH)
  })

  test('prints the setup of each MCP client, and lists the tools', async () => {
    const cursor = terminal(fetch)
    expect(await runCli(['mcp', 'config', 'cursor'], cursor.io)).toBe(0)
    expect(JSON.parse(cursor.out[0]!)).toEqual({ mcpServers: { opensend: { command: 'opensend', args: ['mcp', 'serve'] } } })
    expect(cursor.err[0]).toContain('.cursor/mcp.json')
    const code = terminal(fetch)
    await runCli(['mcp', 'config', 'claude-code'], code.io)
    expect(code.out[0]).toBe('claude mcp add --scope user opensend -- opensend mcp serve')
    const codex = terminal(fetch)
    await runCli(['mcp', 'config', 'codex'], codex.io)
    expect(codex.out[0]).toBe('[mcp_servers.opensend]\ncommand = "opensend"\nargs = ["mcp", "serve"]')
    const vscode = terminal(fetch)
    await runCli(['mcp', 'config', 'vscode'], vscode.io)
    expect(JSON.parse(vscode.out[0]!).servers.opensend.type).toBe('stdio')
    const clients = terminal(fetch)
    await runCli(['mcp', 'config', '--json'], clients.io)
    expect(JSON.parse(clients.out[0]!).map((row: { client: string }) => row.client)).toContain('claude-desktop')
    const unknown = terminal(fetch)
    expect(await runCli(['mcp', 'config', 'notepad'], unknown.io)).toBe(CLI_EXITS.USAGE)
    const tools = terminal(fetch)
    expect(await runCli(['mcp', 'tools'], tools.io)).toBe(0)
    expect(JSON.parse(tools.out[0]!)).toHaveLength(dashboardToolMethods().length)
    expect(JSON.parse(tools.out[0]!)[0]).toMatchObject({ tool: 'emails_send', command: 'opensend emails send' })
  })

  test('names a command an MCP client can still start after an upgrade', async () => {
    const folder = mkdtempSync(join(HOMES, 'install-'))
    const script = join(folder, 'opensend.js')
    writeFileSync(script, '')
    const shims = join(folder, 'bin')
    mkdirSync(shims)
    symlinkSync(script, join(shims, 'opensend'))
    const runtime = '/opt/node 24/bin/node'
    const setupOf = async (env: Record<string, string>, args: string[]) => {
      const run = terminal(fetch, { env, self: { command: runtime, args } })
      expect(await runCli(['mcp', 'config', 'claude-code'], run.io)).toBe(0)
      return run
    }
    const installed = await setupOf({ PATH: shims }, [script])
    expect(installed.out[0]).toBe('claude mcp add --scope user opensend -- opensend mcp serve')

    const cache = join(folder, '_npx', 'a1b2', 'node_modules')
    mkdirSync(join(cache, '.bin'), { recursive: true })
    symlinkSync(script, join(cache, '.bin', 'opensend'))
    const once = await setupOf({ PATH: join(cache, '.bin') }, [join(cache, '@open-send', 'cli', 'opensend.js')])
    expect(once.out[0]).toBe(`claude mcp add --scope user opensend -- npx -y ${CLI_PACKAGE} mcp serve`)

    const loose = await setupOf({ PATH: '' }, [script])
    expect(loose.out[0]).toBe(`claude mcp add --scope user opensend -- '${runtime}' ${script} mcp serve`)
    expect(loose.err.join('\n')).toContain(`npm install --global ${CLI_PACKAGE}`)
    const desktop = terminal(fetch, { env: { PATH: '' }, self: { command: runtime, args: [script] } })
    expect(await runCli(['mcp', 'config', 'cursor'], desktop.io)).toBe(0)
    expect(JSON.parse(desktop.out[0]!).mcpServers.opensend).toEqual({ command: runtime, args: [script, 'mcp', 'serve'] })
  })

  test('never sends a key over plain http to another computer', async () => {
    const sent: string[] = []
    const watching = (async (input: RequestInfo | URL) => {
      sent.push(String(input))
      return new Response('{}', { headers: { 'content-type': 'application/json' } })
    }) as unknown as typeof fetch

    const fromEnv = terminal(watching, {
      env: { OPENSEND_API_KEY: 'os_plain', OPENSEND_API_URL: 'http://api.example.com' },
    })
    expect(await runCli(['account', 'get'], fromEnv.io)).toBe(CLI_EXITS.USAGE)

    const saved = terminal(watching)
    const folder = join(saved.home, CLI_CONFIG_FOLDER, CLI_BIN)
    mkdirSync(folder, { recursive: true, mode: 0o700 })
    writeFileSync(
      join(folder, CLI_CONFIG_NAME),
      JSON.stringify({
        active: 'plain',
        profiles: { plain: { apiKey: 'os_plain', baseUrl: 'http://api.example.com' } },
      }),
      { mode: 0o600 },
    )
    expect(await runCli(['account', 'get'], saved.io)).toBe(CLI_EXITS.USAGE)
    expect(sent).toEqual([])

    const local = terminal(watching, {
      env: { OPENSEND_API_KEY: 'os_plain', OPENSEND_API_URL: 'http://127.0.0.1:9' },
    })
    await runCli(['account', 'get'], local.io)
    expect(sent).toHaveLength(1)
  })

  test('follows no redirect, so neither a key nor a sign-in code goes to another address', async () => {
    const modes: Array<string | undefined> = []
    const moved = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      modes.push(init?.redirect)
      return new Response(null, { status: 307, headers: { location: 'https://elsewhere.example/v1/mcp' } })
    }) as unknown as typeof fetch

    const login = terminal(moved, { answer: '' })
    expect(await runCli(['login', '--api-url', ORIGIN, '--no-browser'], login.io)).toBe(CLI_EXITS.UNREACHABLE)
    expect(login.err.join('\n')).toContain(`The API at ${ORIGIN} answered with a redirect`)

    const lines = [
      JSON.stringify({ jsonrpc: '2.0', id: 4, method: 'tools/list' }),
      JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }),
    ]
    const bridge = terminal(moved, { env: keyed(`${PRODUCT_KEY_PREFIX}moved`), lines })
    expect(await runCli(['mcp', 'serve'], bridge.io)).toBe(0)
    expect(bridge.out).toHaveLength(1)
    expect(JSON.parse(bridge.out[0]!)).toMatchObject({
      id: 4,
      error: { code: -32000, message: expect.stringContaining(`The API at ${ORIGIN} answered with a redirect`) },
    })
    expect(modes).toEqual(['manual', 'manual', 'manual'])
  })

  test('keeps the cases the release review found from failing quietly', async () => {
    const { fetcher, key, browser } = await served()
    const env = keyed(key)

    const absent = terminal(answering(404, { error: 'not_found' }), { answer: '' })
    expect(await runCli(['login', '--api-url', ORIGIN, '--no-browser'], absent.io)).toBe(CLI_EXITS.AUTH)
    expect(absent.err.join('\n')).toContain('login --with-token')
    const offline = terminal((async () => { throw new TypeError('offline') }) as unknown as typeof fetch, { answer: '' })
    expect(await runCli(['login', '--api-url', ORIGIN, '--no-browser', '--json'], offline.io)).toBe(CLI_EXITS.UNREACHABLE)
    expect(JSON.parse(offline.err.at(-1)!).error).toMatchObject({ code: 'unreachable' })

    const fromEnv = terminal(fetcher, { answer: '', env: { OPENSEND_API_URL: ORIGIN }, openUrl: browser(true) })
    expect(await runCli(['login', '--json'], fromEnv.io)).toBe(0)
    expect(JSON.parse(fromEnv.out[0]!)).toMatchObject({ address: ORIGIN })
    expect(fromEnv.err.join('\n')).toContain('does not open by itself')

    const manual = terminal(fetcher, { answer: '' })
    const running = runCli(['login', '--api-url', ORIGIN, '--no-browser', '--profile', 'by-hand'], manual.io)
    for (let tries = 0; tries < 100 && !manual.err.join('\n').includes(API_PATHS.DASHBOARD_OAUTH_AUTHORIZE); tries += 1) {
      await Bun.sleep(10)
    }
    expect(manual.err.join('\n')).not.toContain('does not open by itself')
    const shown = manual.err.join('\n').split(/\s+/).find((word) => word.includes(API_PATHS.DASHBOARD_OAUTH_AUTHORIZE))!
    await browser(true)(shown)
    expect(await running).toBe(0)

    const narrow = terminal(fetcher, { env, tty: true, columns: 40 })
    expect(await runCli(['api-keys', 'create', '--name', 'Narrow terminal', '--access', 'full'], narrow.io)).toBe(0)
    const tokenLine = narrow.out[0]!.split('\n').find((line) => line.startsWith('token'))!
    const token = tokenLine.split(/\s+/)[1]!
    expect(token.startsWith(PRODUCT_KEY_PREFIX)).toBe(true)
    const withToken = terminal(fetcher, { env: keyed(token) })
    expect(await runCli(['whoami'], withToken.io)).toBe(0)

    const page = join(mkdtempSync(join(HOMES, 'files-')), 'mail.html')
    writeFileSync(page, '<p>Hi</p>')
    const sendArgs = ['emails', 'send', '--from', 'a@example.com', '--to', 'b@example.com', '--subject', 'Hi', '--dry-run']
    const named = terminal(fetcher, { env })
    expect(await runCli([...sendArgs, '--html', `@${page}`], named.io)).toBe(CLI_EXITS.USAGE)
    expect(named.err.join('\n')).toContain('--input')
    const literal = terminal(fetcher, { env })
    expect(await runCli([...sendArgs, '--html', '@nobody-here'], literal.io)).toBe(0)
    expect(JSON.parse(literal.out[0]!).body.html).toBe('@nobody-here')

    const typed = terminal(fetcher, { env })
    expect(await runCli(['contact-properties', 'create', '--key', 'age', '--type', 'number', '--fallback', '5', '--dry-run'], typed.io)).toBe(0)
    expect(JSON.parse(typed.out[0]!).body.fallback).toBe(5)
    const worded = terminal(fetcher, { env })
    expect(await runCli(['contact-properties', 'create', '--key', 'city', '--type', 'string', '--fallback', '"Paris"', '--dry-run'], worded.io)).toBe(0)
    expect(JSON.parse(worded.out[0]!).body.fallback).toBe('Paris')

    const wrongKey = terminal(fetcher, { env: keyed(`${PRODUCT_KEY_PREFIX}not_a_key`) })
    expect(await runCli(['domains', 'list'], wrongKey.io)).toBe(CLI_EXITS.AUTH)
    expect(wrongKey.err.join('\n')).toContain('opensend login')

    for (const line of CLI_EXIT_LINES) {
      if (line.error !== null) expect(CLI_EXIT_CODES[line.code]).toBe(line.error)
    }
  })

  test('prints completion scripts that the shells accept', async () => {
    const scripts: Record<string, string> = {}
    for (const shell of ['bash', 'zsh', 'fish']) {
      const run = terminal(fetch)
      expect(await runCli(['completion', shell], run.io)).toBe(0)
      scripts[shell] = run.out[0]!
    }
    expect(scripts.bash).toContain('complete -F _opensend opensend')
    expect(scripts.bash).toContain('"emails send")')
    expect(scripts.bash).toContain('--scheduled-at')
    expect(scripts.zsh).toContain('bashcompinit')
    expect(scripts.fish).toContain('__fish_seen_subcommand_from emails')
    expect(Bun.spawnSync(['bash', '-n'], { stdin: new TextEncoder().encode(scripts.bash) }).exitCode).toBe(0)
    if (Bun.which('zsh')) {
      expect(Bun.spawnSync(['zsh', '-n'], { stdin: new TextEncoder().encode(scripts.zsh) }).exitCode).toBe(0)
    }
    const unknown = terminal(fetch)
    expect(await runCli(['completion', 'powershell'], unknown.io)).toBe(CLI_EXITS.USAGE)
  })

  test('answers help as text and as JSON', async () => {
    const top = terminal(fetch, { tty: true })
    expect(await runCli([], top.io)).toBe(0)
    expect(top.out[0]).toContain('login')
    expect(top.out[0]).toContain('api-keys')
    const method = terminal(fetch, { tty: true })
    expect(await runCli(['emails', 'send', '--help'], method.io)).toBe(0)
    expect(method.out[0]).toContain('Usage: opensend emails send [flags]')
    expect(method.out[0]).toContain('--to <a,b> (needed)')
    expect(method.out[0]).toContain('--scheduled-at <text>')
    expect(method.out[0]).toContain(`Request: POST /v1/emails. Docs: ${PRODUCT_SITE_URL}/docs/cli/emails/send`)
    const removal = terminal(fetch, { tty: true })
    await runCli(['help', 'domains', 'remove'], removal.io)
    expect(removal.out[0]).toContain('Usage: opensend domains remove <id>')
    expect(removal.out[0]).toContain('--yes')
    expect(removal.out[0]).toContain(`Request: DELETE /v1/domains/{id}. Docs: ${PRODUCT_SITE_URL}/docs/cli/domains/remove`)
    const narrow = terminal(fetch, { tty: true, columns: 80 })
    await runCli(['templates', 'restore', '--help'], narrow.io)
    const lines = narrow.out[0]!.split('\n')
    const asks = lines.indexOf('Request: POST /v1/templates/{id}/versions/{version}/restore.')
    expect(asks).toBeGreaterThan(0)
    expect(lines.slice(asks + 1, asks + 3)).toEqual([
      `Docs: ${PRODUCT_SITE_URL}/docs/cli/templates/restore`,
      'Every command also takes --json, --input, --dry-run and --profile.',
    ])
    const group = terminal(fetch, { tty: true })
    await runCli(['emails'], group.io)
    expect(group.out[0]).toContain('Usage: opensend emails <action>')
    expect(group.out[0]).toContain('Cancel email')
    const json = terminal(fetch)
    await runCli(['templates', 'version', '--help', '--json'], json.io)
    expect(JSON.parse(json.out[0]!)).toMatchObject({
      command: 'opensend templates version',
      arguments: ['id', 'version'],
      tool: 'templates_version',
      request: 'GET /v1/templates/{id}/versions/{version}',
      docs: `${PRODUCT_SITE_URL}/docs/cli/templates/version`,
    })
    const declared = new Map(dashboardToolMethods().map((one) => [one.name, one]))
    for (const command of OPENSEND_METHODS.filter((one) => one.tool !== null)) {
      const source = declared.get(command.name)!
      const help = methodHelpOf(command)
      expect({ name: command.name, request: help.request, docs: help.docs }).toEqual({
        name: command.name,
        request: `${source.http.method} ${openApiPath(source.http.path)}`,
        docs: `${PRODUCT_SITE_URL}${fillPath(APP_PATHS.DOCS_CLI_METHOD, { resource: docsResourceId(source.namespace), method: source.call })}`,
      })
    }
    const flags = terminal(fetch)
    await runCli(['help', 'emails', 'send', '--json'], flags.io)
    expect(JSON.parse(flags.out[0]!).flags).toContainEqual(expect.objectContaining({ flag: '--to', kind: 'list', required: true }))
    const version = terminal(fetch)
    await runCli(['--version'], version.io)
    expect(version.out).toEqual([CLI_VERSION])
    const all = terminal(fetch, { tty: true })
    await runCli(['commands'], all.io)
    expect(all.out[0]!.split('\n')).toHaveLength(dashboardToolMethods().length)
  })

  test('sends a request of its own with api', async () => {
    const { fetcher, key } = await served()
    const env = keyed(key)
    const listed = terminal(fetcher, { env })
    expect(await runCli(['api', 'get', API_PATHS.DASHBOARD_DOMAINS, '--input', '{"limit":1}'], listed.io)).toBe(0)
    expect(JSON.parse(listed.out[0]!).data).toHaveLength(1)
    const verb = terminal(fetcher, { env })
    expect(await runCli(['api', 'FETCH', API_PATHS.DASHBOARD_DOMAINS], verb.io)).toBe(CLI_EXITS.USAGE)
    const path = terminal(fetcher, { env })
    expect(await runCli(['api', 'GET', 'domains'], path.io)).toBe(CLI_EXITS.USAGE)
  })
})
