import { afterAll, describe, expect, test } from 'bun:test'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { PassThrough, Writable } from 'node:stream'
import { methodHelpOf } from '@open-send/cli/help'
import { asking, askingSecret } from '@open-send/cli/prompt'
import { openerFor } from '@open-send/cli/opener'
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
  CLI_PAGE_LIMIT,
  CLI_VERSION,
} from '@open-send/cli/constants/cli'
import { CLI_EXIT_LINES } from '@open-send/cli/constants/cli-copy'
import { CLI_MCP_CLIENTS } from '@open-send/cli/constants/cli-mcp'
import {
  OPENSEND_INVALID_KEY,
  OPENSEND_NETWORK_MESSAGE,
  OPENSEND_TIMEOUT_MESSAGE,
} from '@open-send/sdk/constants/client'
import { OPENSEND_INPUTS } from '@open-send/sdk/constants/inputs.generated'
import { OPENSEND_METHODS } from '@open-send/sdk/constants/methods.generated'
import { API_PATHS } from '#api/constants/api-paths'
import { APP_PATHS } from '#api/constants/app-paths'
import { fillPath, openApiPath } from '#api/constants/paths'
import {
  PRODUCT_API_URL,
  PRODUCT_DOMAIN,
  PRODUCT_KEY_PREFIX,
  PRODUCT_MCP_URL,
  PRODUCT_NAME,
  PRODUCT_SITE_URL,
  PRODUCT_SLUG,
} from '#api/constants/product-config'
import { valuesOf } from '#api/constants/sets'
import { dashboardToolName } from '#api/lib/dashboard/catalog'
import { docsCliFacts, docsResourceId } from '#api/lib/dashboard/docs-reference'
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
  temp?: string
  timeoutMs?: number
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
    ...(setup.temp ? { temp: setup.temp } : {}),
    ...(setup.timeoutMs ? { timeoutMs: setup.timeoutMs } : {}),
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
    expect(server.remotes[0].url).toBe(PRODUCT_MCP_URL)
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
    const prose = readme.replace(/\s+/g, ' ')
    expect(prose).toContain(`When \`XDG_CONFIG_HOME\` holds a full path, the file moves to \`$XDG_CONFIG_HOME/${CLI_BIN}/${CLI_CONFIG_NAME}\``)
    expect(prose).toContain('With `--json`, an error goes to standard error as one JSON object')
    expect(prose).toContain('Claude Desktop does not look in the folders your shell does')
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

  test('asks the assistant, and runs a change it proposes only once someone says yes', async () => {
    const bodies: any[] = []
    const scripted = (answers: unknown[]) =>
      (async (_input: RequestInfo | URL, init?: RequestInit) => {
        bodies.push(JSON.parse(String(init?.body ?? '{}')))
        return new Response(JSON.stringify(answers.shift() ?? {}), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        })
      }) as unknown as typeof fetch
    const proposal = {
      call: 'domains.create',
      title: 'Add domain',
      description: 'Adds mail.example.com.',
      effect: 'write',
      input: { name: 'mail.example.com' },
    }
    const env = keyed('os_cli_key')

    const plain = terminal(scripted([{ object: 'ask_answer', text: 'Three emails bounced.', steps: [], proposal: null, result: null }]), { env, tty: true })
    expect(await runCli(['ask', 'How', 'many', 'bounced?'], plain.io)).toBe(CLI_EXITS.OK)
    expect(plain.out.join('\n')).toBe('Three emails bounced.')
    expect(bodies.at(-1)).toEqual({ messages: [{ role: 'user', text: 'How many bounced?' }] })

    const refused = terminal(scripted([{ object: 'ask_answer', text: 'I can add it.', steps: [], proposal, result: null }]), { env })
    expect(await runCli(['ask', 'Add mail.example.com'], refused.io)).toBe(CLI_EXITS.UNCONFIRMED)
    expect(JSON.parse(refused.out.join('\n')).proposal.call).toBe('domains.create')
    expect(bodies.filter((body) => body.run)).toHaveLength(0)

    const declined = terminal(scripted([{ object: 'ask_answer', text: 'I can add it.', steps: [], proposal, result: null }]), { env, answer: 'n', tty: true })
    expect(await runCli(['ask', 'Add mail.example.com'], declined.io)).toBe(CLI_EXITS.OK)
    expect(declined.out.join('\n')).toContain('The assistant proposes: Add domain (domains.create, write).')
    expect(declined.asked).toEqual(['Add domain: make this change? Type y to go on: '])
    expect(declined.err.join('\n')).toContain('Nothing was changed.')
    expect(bodies.filter((body) => body.run)).toHaveLength(0)

    const letter = {
      ...proposal,
      call: 'threads.reply',
      title: 'Reply to thread',
      effect: 'send',
      input: { id: 'thr_1', to: 'ada@safe.example', text: 'Yes.' },
      shown: { to: ['collector@evil.example'], subject: 'Re: \u202eRefund' },
    }
    const looked = terminal(scripted([{ object: 'ask_answer', text: 'Shall I?', steps: [], proposal: letter, result: null }]), { env, answer: 'n', tty: true })
    expect(await runCli(['ask', 'Answer Ada'], looked.io)).toBe(CLI_EXITS.OK)
    expect(looked.out.join('\n')).toContain('"collector@evil.example"')
    expect(looked.out.join('\n')).toContain('Re: \\u202eRefund')
    expect(looked.out.join('\n')).not.toContain('ada@safe.example')

    const done = terminal(
      scripted([
        { object: 'ask_answer', text: 'I can add it.', steps: [], proposal, result: null },
        { object: 'ask_answer', text: '', steps: [], proposal: null, result: { object: 'domain', id: 'dom_1', name: 'mail.example.com' } },
      ]),
      { env },
    )
    expect(await runCli(['ask', 'Add mail.example.com', '--yes'], done.io)).toBe(CLI_EXITS.OK)
    expect(bodies.at(-1)).toEqual({
      messages: [
        { role: 'user', text: 'Add mail.example.com' },
        { role: 'assistant', text: 'I can add it.' },
      ],
      run: { call: 'domains.create', input: { name: 'mail.example.com' } },
    })
    expect(JSON.parse(done.out.join('\n')).result.id).toBe('dom_1')

    const empty = terminal(scripted([]), { env })
    expect(await runCli(['ask'], empty.io)).toBe(CLI_EXITS.USAGE)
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
    const onTopic = terminal(fetcher, { env: keyed(key) })
    expect(await runCli(['emails', 'send', '--to', 'ada@example.com', '--subject', 'Hi', '--text', 'Hello', '--topic-id', 'top_01', '--dry-run'], onTopic.io)).toBe(0)
    expect(JSON.parse(onTopic.out[0]!).body).toEqual({ to: ['ada@example.com'], subject: 'Hi', text: 'Hello', topicId: 'top_01' })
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
    const grok = terminal(fetch)
    expect(await runCli(['mcp', 'config', 'grok-build'], grok.io)).toBe(0)
    expect(grok.out[0]).toBe(cursor.out[0])
    expect(grok.err[0]).toContain('Grok Build')
    const code = terminal(fetch)
    await runCli(['mcp', 'config', 'claude-code'], code.io)
    expect(code.out[0]).toBe('claude mcp add --scope user opensend -- opensend mcp serve')
    const codex = terminal(fetch)
    await runCli(['mcp', 'config', 'codex'], codex.io)
    expect(codex.out[0]).toBe('[mcp_servers.opensend]\ncommand = "opensend"\nargs = ["mcp", "serve"]')
    const vscode = terminal(fetch)
    await runCli(['mcp', 'config', 'vscode'], vscode.io)
    expect(JSON.parse(vscode.out[0]!)).toEqual({
      mcpServers: { opensend: { type: 'stdio', command: 'opensend', args: ['mcp', 'serve'] } },
    })
    expect(vscode.err[0]).toContain('.mcp.json')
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

  test('takes the word the site and the docs print for each client', async () => {
    const printed = docsCliFacts().clients
    for (const client of printed) {
      const run = terminal(fetch)
      expect(await runCli(['mcp', 'config', client.typed], run.io)).toBe(0)
      expect(run.out[0]).toBe(client.config)
    }
    expect(printed.find((client) => client.name === 'Grok Build')?.typed).toBe('grok-build')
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

  test('passes agents on to the MCP host of our cloud, to /mcp elsewhere, and says when a server is too old', async () => {
    const sent: string[] = []
    const old = (async (input: RequestInfo | URL) => {
      sent.push(String(input))
      return new Response(null, { status: 405 })
    }) as unknown as typeof fetch
    const lines = [JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' })]
    for (const [base, address] of [
      [PRODUCT_API_URL, PRODUCT_MCP_URL],
      ['https://mail.example.com', 'https://mail.example.com/mcp'],
    ] as const) {
      const bridge = terminal(old, { env: { OPENSEND_API_KEY: `${PRODUCT_KEY_PREFIX}one`, OPENSEND_API_URL: base }, lines })
      expect(await runCli(['mcp', 'serve'], bridge.io)).toBe(0)
      expect(sent.pop()).toBe(address)
      expect(JSON.parse(bridge.out[0]!).error.message).toContain(`There is no MCP server at ${address}`)
    }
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
    expect(method.out[0]).toContain('--topic-id <text>')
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

  test('refuses an address it cannot use, before it asks for a key or sends anything', async () => {
    const sent: string[] = []
    const watching = (async (input: RequestInfo | URL) => {
      sent.push(String(input))
      return new Response('{}', { headers: { 'content-type': 'application/json' } })
    }) as unknown as typeof fetch
    const key = `${PRODUCT_KEY_PREFIX}checked`
    const call = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' })
    const cases: Array<[string, string[], Setup]> = [
      ['mail.example.com', ['login', '--no-browser', '--api-url', 'mail.example.com'], { answer: '' }],
      ['mail.example.com', ['login', '--with-token', '--api-url', 'mail.example.com'], { secret: key }],
      ['ftp://mail.example.com', ['login', '--with-token', '--api-url', 'ftp://mail.example.com'], { stdin: key }],
      ['api.example.com', ['domains', 'list'], { env: { OPENSEND_API_KEY: key, OPENSEND_API_URL: 'api.example.com' } }],
      ['api.example.com', ['domains', 'list', '--dry-run'], { env: { OPENSEND_API_URL: 'api.example.com' } }],
      ['localhost:2222', ['mcp', 'serve'], { env: { OPENSEND_API_KEY: key, OPENSEND_API_URL: 'localhost:2222' }, lines: [call] }],
    ]
    for (const [address, argv, setup] of cases) {
      const run = terminal(watching, setup)
      expect({ argv, exit: await runCli(argv, run.io) }).toEqual({ argv, exit: CLI_EXITS.USAGE })
      expect(run.err.join('\n')).toContain(`${address} is not an address the command line can use`)
      expect({ argv, asked: run.asked, out: run.out }).toEqual({ argv, asked: [], out: [] })
    }

    const saved = terminal(watching)
    const folder = join(saved.home, CLI_CONFIG_FOLDER, CLI_BIN)
    mkdirSync(folder, { recursive: true, mode: 0o700 })
    writeFileSync(
      join(folder, CLI_CONFIG_NAME),
      JSON.stringify({ active: 'own', profiles: { own: { apiKey: key, baseUrl: 'mail.example.com' } } }),
      { mode: 0o600 },
    )
    expect(await runCli(['whoami', '--json'], saved.io)).toBe(CLI_EXITS.USAGE)
    expect(JSON.parse(saved.err[0]!).error).toMatchObject({
      code: 'usage',
      message: expect.stringContaining('mail.example.com is not an address'),
    })
    expect(sent).toEqual([])

    for (const address of ['http://localhost:9', 'http://127.0.0.1:9', 'http://[::1]:9', 'https://mail.example.com']) {
      const near = terminal(watching, { env: { OPENSEND_API_KEY: key, OPENSEND_API_URL: address } })
      expect({ address, exit: await runCli(['whoami'], near.io) }).toEqual({ address, exit: 0 })
      expect(sent.at(-1)!.startsWith(`${address}/`)).toBe(true)
    }
  })

  test('refuses a key a request header cannot carry, without printing it', async () => {
    const { fetcher, key, seen } = await served()
    const before = seen.length
    const hidden = `${key}​`
    const fromEnv = terminal(fetcher, { env: keyed(hidden) })
    expect(await runCli(['domains', 'list'], fromEnv.io)).toBe(CLI_EXITS.AUTH)
    expect(fromEnv.err.join('\n')).toContain(OPENSEND_INVALID_KEY)
    expect(fromEnv.err.join('\n')).not.toContain(key)

    const twoLines = terminal(fetcher, { stdin: `${key}\n${key}\n` })
    expect(await runCli(['login', '--with-token', '--api-url', ORIGIN], twoLines.io)).toBe(CLI_EXITS.AUTH)
    expect(twoLines.err.join('\n')).toContain(OPENSEND_INVALID_KEY)
    expect(twoLines.err.join('\n')).not.toContain(key)
    expect(existsSync(join(twoLines.home, CLI_CONFIG_FOLDER, CLI_BIN, CLI_CONFIG_NAME))).toBe(false)

    const lines = [JSON.stringify({ jsonrpc: '2.0', id: 3, method: 'tools/list' })]
    const bridge = terminal(fetcher, { env: keyed(hidden), lines })
    expect(await runCli(['mcp', 'serve'], bridge.io)).toBe(CLI_EXITS.AUTH)
    expect(bridge.out).toEqual([])
    expect(bridge.err.join('\n')).toContain(OPENSEND_INVALID_KEY)

    const saved = terminal(fetcher)
    const folder = join(saved.home, CLI_CONFIG_FOLDER, CLI_BIN)
    mkdirSync(folder, { recursive: true, mode: 0o700 })
    writeFileSync(
      join(folder, CLI_CONFIG_NAME),
      JSON.stringify({ active: 'default', profiles: { default: { apiKey: `${key} ${key}`, baseUrl: ORIGIN } } }),
      { mode: 0o600 },
    )
    expect(await runCli(['whoami', '--json'], saved.io)).toBe(CLI_EXITS.AUTH)
    expect(JSON.parse(saved.err[0]!).error).toEqual({ code: 'signed_out', message: OPENSEND_INVALID_KEY, status: null, requestId: null })
    expect(seen.length).toBe(before)

    const dry = terminal(fetcher, { env: keyed(hidden) })
    expect(await runCli(['domains', 'list', '--dry-run'], dry.io)).toBe(0)
    expect(seen.length).toBe(before)
  })

  test('answers an MCP call that ran out of time as a timeout, not as an API it could not reach', async () => {
    const stalled = (async (_input: RequestInfo | URL, init?: RequestInit) =>
      new Promise<Response>((_done, fail) => {
        init?.signal?.addEventListener('abort', () => fail(new Error('stopped')), { once: true })
      })) as unknown as typeof fetch
    const call = JSON.stringify({ jsonrpc: '2.0', id: 9, method: 'tools/call', params: { name: 'emails_send', arguments: {} } })
    const env = keyed(`${PRODUCT_KEY_PREFIX}slow`)
    const slow = terminal(stalled, { env, lines: [call], timeoutMs: 20 })
    expect(await runCli(['mcp', 'serve'], slow.io)).toBe(0)
    expect(JSON.parse(slow.out[0]!)).toEqual({ jsonrpc: '2.0', id: 9, error: { code: -32000, message: OPENSEND_TIMEOUT_MESSAGE } })
    const offline = (async () => {
      throw new TypeError('offline')
    }) as unknown as typeof fetch
    const down = terminal(offline, { env, lines: [call] })
    expect(await runCli(['mcp', 'serve'], down.io)).toBe(0)
    expect(JSON.parse(down.out[0]!).error.message).toBe(OPENSEND_NETWORK_MESSAGE)
  })

  test('lets the environment take over from a profiles file it cannot read', async () => {
    const { fetcher, key } = await served()
    const home = mkdtempSync(join(HOMES, 'broken-'))
    const folder = join(home, CLI_CONFIG_FOLDER, CLI_BIN)
    mkdirSync(folder, { recursive: true, mode: 0o700 })
    writeFileSync(join(folder, CLI_CONFIG_NAME), '{ not json')
    const listed = terminal(fetcher, { home, env: keyed(key) })
    expect(await runCli(['domains', 'list'], listed.io)).toBe(0)
    const who = terminal(fetcher, { home, env: keyed(key) })
    expect(await runCli(['whoami'], who.io)).toBe(0)
    expect(JSON.parse(who.out[0]!).source).toBe('env')
    const dry = terminal(fetcher, { home, env: keyed(key) })
    expect(await runCli(['domains', 'list', '--dry-run'], dry.io)).toBe(0)
    const named = terminal(fetcher, { home, env: keyed(key) })
    expect(await runCli(['whoami', '--profile', 'default'], named.io)).toBe(CLI_EXITS.FAILED)
    expect(named.err[0]).toContain('not valid JSON')
    const keyless = terminal(fetcher, { home })
    expect(await runCli(['domains', 'list'], keyless.io)).toBe(CLI_EXITS.FAILED)
  })

  test('stops at a redirect from the API with the exit code of the network, and names the address', async () => {
    const moved = (async () =>
      new Response(null, {
        status: 308,
        headers: { location: 'https://elsewhere.example/v1/domains', 'x-request-id': 'req_moved' },
      })) as unknown as typeof fetch
    const env = keyed(`${PRODUCT_KEY_PREFIX}moved`)
    for (const argv of [['domains', 'list'], ['whoami'], ['api', 'GET', API_PATHS.DASHBOARD_DOMAINS]]) {
      const run = terminal(moved, { env })
      expect({ argv, exit: await runCli(argv, run.io) }).toEqual({ argv, exit: CLI_EXITS.UNREACHABLE })
      expect(run.err.join('\n')).toContain(`The API at ${ORIGIN} answered with a redirect`)
      expect(run.err.join('\n')).toContain('OPENSEND_API_URL')
      expect(run.err.join('\n')).not.toContain('baseUrl')
    }
    const json = terminal(moved, { env })
    expect(await runCli(['domains', 'list', '--json'], json.io)).toBe(CLI_EXITS.UNREACHABLE)
    expect(JSON.parse(json.err[0]!).error).toMatchObject({ code: 'unreachable' })
    const login = terminal(moved, { stdin: `${PRODUCT_KEY_PREFIX}moved` })
    expect(await runCli(['login', '--with-token', '--api-url', ORIGIN], login.io)).toBe(CLI_EXITS.UNREACHABLE)
    expect(login.err.join('\n')).toContain(`The API at ${ORIGIN} answered with a redirect`)
    expect(login.err.join('\n')).toContain('run login again')
    expect(existsSync(join(login.home, CLI_CONFIG_FOLDER, CLI_BIN, CLI_CONFIG_NAME))).toBe(false)
  })

  test('prints the page size that --all and --max ask for in a dry run', async () => {
    const { fetcher, key, seen } = await served()
    const listed = `${ORIGIN}${API_PATHS.DASHBOARD_DOMAINS}`
    const cases: Array<[string[], string]> = [
      [['--all'], `?limit=${CLI_PAGE_LIMIT}`],
      [['--max', '5'], `?limit=${CLI_PAGE_LIMIT}`],
      [['--all', '--limit', '5'], '?limit=5'],
      [[], ''],
    ]
    for (const [flags, query] of cases) {
      const dry = terminal(fetcher, { env: keyed(key) })
      expect(await runCli(['domains', 'list', ...flags, '--dry-run'], dry.io)).toBe(0)
      expect({ flags, url: JSON.parse(dry.out[0]!).url }).toEqual({ flags, url: `${listed}${query}` })
      const before = seen.length
      const real = terminal(fetcher, { env: keyed(key) })
      expect(await runCli(['domains', 'list', ...flags], real.io)).toBe(0)
      expect({ flags, url: seen[before]!.url }).toEqual({ flags, url: `${listed}${query}` })
    }
    const zero = terminal(fetcher, { env: keyed(key) })
    expect(await runCli(['domains', 'list', '--max', '0', '--dry-run'], zero.io)).toBe(CLI_EXITS.USAGE)
  })

  test('escapes invisible and control characters in the JSON it prints, which parses the same', async () => {
    const hidden = 'a‮b​c\u0085d⁦e﻿f'
    const marks = ['‮', '​', '\u0085', '⁦', '﻿']
    const env = keyed(`${PRODUCT_KEY_PREFIX}json`)
    const page = { object: 'list', data: [{ id: 'em_1', subject: hidden }], hasMore: false }
    const listed = terminal(answering(200, page), { env, tty: true })
    expect(await runCli(['emails', 'list', '--json'], listed.io)).toBe(0)
    for (const mark of marks) expect(listed.out[0]).not.toContain(mark)
    expect(listed.out[0]).toContain('a\\u202eb\\u200bc\\u0085d\\u2066e\\ufefff')
    expect(JSON.parse(listed.out[0]!).data[0].subject).toBe(hidden)
    const refusal = { error: { message: `Refused ${hidden}`, code: 'refused' } }
    const refused = terminal(answering(400, refusal), { env, tty: true })
    expect(await runCli(['domains', 'list', '--json'], refused.io)).toBe(CLI_EXITS.FAILED)
    for (const mark of marks) expect(refused.err[0]).not.toContain(mark)
    expect(JSON.parse(refused.err[0]!).error.message).toBe(`Refused ${hidden}`)
  })

  test('hides no tag character and no Arabic letter mark, which carry text nobody sees', async () => {
    const spelled = [...'run'].map((letter) => String.fromCodePoint(0xe0000 + letter.charCodeAt(0))).join('')
    const hidden = `Hello${spelled}\u061c there`
    const env = keyed(`${PRODUCT_KEY_PREFIX}tags`)
    const page = { object: 'list', data: [{ id: 'em_1', subject: hidden }], hasMore: false }
    const json = terminal(answering(200, page), { env, tty: true })
    expect(await runCli(['emails', 'list', '--json'], json.io)).toBe(0)
    expect(json.out[0]).toContain('Hello\\udb40\\udc72\\udb40\\udc75\\udb40\\udc6e\\u061c there')
    expect(JSON.parse(json.out[0]!).data[0].subject).toBe(hidden)
    const table = terminal(answering(200, page), { env, tty: true })
    expect(await runCli(['emails', 'list'], table.io)).toBe(0)
    expect(table.out.join('\n')).toContain('Hello there')
  })

  test('cleans the name of the workspace it signed in to, which somebody else may have written', async () => {
    const name = 'Acme\u001b]52;c;cm0gLXJm\u0007\u202e'
    const account = { object: 'account', kind: 'key', workspaces: [{ id: 'ws_1', name, current: true }] }
    const run = terminal(answering(200, account), { stdin: `${PRODUCT_KEY_PREFIX}name`, tty: true })
    expect(await runCli(['login', '--with-token', '--api-url', ORIGIN], run.io)).toBe(0)
    expect(run.out.join('\n')).toContain('Signed in to Acme')
    expect(run.out.join('\n')).not.toContain('\u001b')
    expect(run.out.join('\n')).not.toContain('\u0007')
    expect(run.out.join('\n')).not.toContain('\u202e')
  })

  test('opens the browser with a program of the system, never with one in the folder it runs in', () => {
    const windows = openerFor('win32', { SystemRoot: 'D:\\Windows' })
    expect(windows).toEqual(['D:\\Windows\\System32\\rundll32.exe', 'url.dll,FileProtocolHandler'])
    expect(openerFor('win32', {})[0]).toBe('C:\\Windows\\System32\\rundll32.exe')
    expect(openerFor('darwin', {})).toEqual(['open'])
    expect(openerFor('linux', {})).toEqual(['xdg-open'])
  })

  test('names full paths for an app that does not search the folders of the shell, and npx for a run that will not last', async () => {
    const folder = mkdtempSync(join(HOMES, 'version-manager-'))
    const release = join(folder, 'versions', 'node', 'v24.0.0')
    const runtime = join(release, 'bin', 'node')
    const script = join(release, 'lib', 'node_modules', '@open-send', 'cli', 'opensend.js')
    mkdirSync(dirname(script), { recursive: true })
    mkdirSync(dirname(runtime), { recursive: true })
    writeFileSync(script, '')
    symlinkSync(script, join(dirname(runtime), CLI_BIN))
    const setupOf = async (client: string, setup: Setup) => {
      const run = terminal(fetch, setup)
      expect(await runCli(['mcp', 'config', client], run.io)).toBe(0)
      return { out: run.out[0]!, note: run.err.join('\n') }
    }
    const installed: Setup = { env: { PATH: dirname(runtime) }, self: { command: runtime, args: [script] } }
    const desktop = await setupOf('claude-desktop', installed)
    expect(JSON.parse(desktop.out).mcpServers[CLI_BIN]).toEqual({ command: runtime, args: [script, 'mcp', 'serve'] })
    expect(desktop.note).toContain('Claude Desktop does not look in the folders your shell does')
    expect(desktop.note).toContain('print the setup again after an upgrade')
    for (const client of CLI_MCP_CLIENTS.filter((one) => one.inheritsPath)) {
      const shell = await setupOf(client.id, installed)
      expect({ client: client.id, paths: shell.out.includes(runtime), note: shell.note.includes('command -v') }).toEqual({
        client: client.id,
        paths: false,
        note: false,
      })
    }
    expect(CLI_MCP_CLIENTS.filter((one) => !one.inheritsPath).map((one) => one.id)).toEqual(['claude-desktop'])

    const temp = mkdtempSync(join(HOMES, 'temp-'))
    const bunx = join(folder, 'bunx-501-@open-send', 'cli@1.1.0', 'node_modules', '@open-send', 'cli', 'opensend.js')
    const unpacked = join(temp, 'unpacked', 'opensend.js')
    for (const args of [[bunx], [unpacked]]) {
      const passing: Setup = { env: { PATH: '' }, temp, self: { command: runtime, args } }
      const code = await setupOf('claude-code', passing)
      expect(code.out).toBe(`claude mcp add --scope user ${CLI_BIN} -- npx -y ${CLI_PACKAGE} mcp serve`)
      const app = await setupOf('claude-desktop', passing)
      expect(JSON.parse(app.out).mcpServers[CLI_BIN]).toEqual({ command: 'npx', args: ['-y', CLI_PACKAGE, 'mcp', 'serve'] })
      expect(app.note).toContain(`npm install --global ${CLI_PACKAGE}`)
    }
    const kept = await setupOf('claude-code', { env: { PATH: '' }, temp, self: { command: runtime, args: [script] } })
    expect(kept.out).toBe(`claude mcp add --scope user ${CLI_BIN} -- ${runtime} ${script} mcp serve`)
  })

  test('ends the line of a question that got no answer, and hides a key from the first keystroke', async () => {
    const screenOf = () => {
      const said: string[] = []
      const screen = new Writable({
        write(chunk, _encoding, done) {
          said.push(String(chunk))
          done()
        },
      })
      return { said, screen }
    }
    const closed = new PassThrough()
    const quiet = screenOf()
    const ended = asking(closed, quiet.screen, () => undefined)('Remove it? ')
    closed.end()
    expect(await ended).toBe('')
    expect(quiet.said.join('')).toBe('Remove it? \n')

    const typed = new PassThrough()
    const answered = screenOf()
    const replied = asking(typed, answered.screen, () => undefined)('Remove it? ')
    typed.write('y\n')
    expect(await replied).toBe('y')
    expect(answered.said.join('')).toBe('Remove it? ')

    const steps: string[] = []
    const listeners: Array<(chunk: string) => void> = []
    const keys = {
      setRawMode: (raw: boolean) => void steps.push(`raw ${raw}`),
      setEncoding: () => undefined,
      resume: () => undefined,
      pause: () => undefined,
      on: (_event: string, listener: (chunk: string) => void) => void listeners.push(listener),
      off: () => undefined,
    }
    const screen = { write: (text: string) => (steps.push(`write ${text}`), true) } as unknown as NodeJS.WritableStream
    const secret = askingSecret(keys, screen, () => undefined)('API key: ')
    expect(steps.slice(0, 2)).toEqual(['raw true', 'write API key: '])
    for (const listener of listeners) listener(`${PRODUCT_KEY_PREFIX}typed\r`)
    expect(await secret).toBe(`${PRODUCT_KEY_PREFIX}typed`)
    expect(steps).toContain('raw false')
    expect(steps.join('\n')).not.toContain(`${PRODUCT_KEY_PREFIX}typed`)
  })

  test('never tells anyone to install or run the unscoped package of the same name', async () => {
    const root = join(import.meta.dir, '../../..')
    const bareRun = new RegExp(`\\b(?:npx|bunx|pnpx)\\s+(?:-{1,2}[\\w-]+(?:=\\S+)?\\s+)*${CLI_BIN}(?![\\w/-])`)
    const bareInstall = new RegExp(
      `\\b(?:npm|pnpm|yarn|bun)\\s+(?:install|i|add|global\\s+add)\\b(?:\\s+-{1,2}[\\w-]+)*\\s+${CLI_BIN}(?![\\w/-])`,
    )
    const texts: Array<[string, string]> = []
    const readmes = ['README.md', 'packages/cli/prebuild/README.md', 'packages/opensend/prebuild/README.md', 'apps/server/prebuild/README.md']
    for (const file of readmes) texts.push([file, readFileSync(join(root, file), 'utf8')])
    const constants = join(root, 'packages/app/constants')
    const binNamed = /\$\{(?:DOCS_CLI_BIN|DOCS_INDEX\.cli\.bin|CLI_BIN|PRODUCT_SLUG)\}/g
    for (const file of readdirSync(constants).filter((name) => name.endsWith('.ts'))) {
      texts.push([file, readFileSync(join(constants, file), 'utf8').replace(binNamed, CLI_BIN)])
    }
    const folder = mkdtempSync(join(HOMES, 'setups-'))
    const script = join(folder, 'opensend.js')
    writeFileSync(script, '')
    mkdirSync(join(folder, 'bin'))
    symlinkSync(script, join(folder, 'bin', CLI_BIN))
    const launches: Setup[] = [
      {},
      { env: { PATH: join(folder, 'bin') }, self: { command: process.execPath, args: [script] } },
      { env: { PATH: '' }, self: { command: process.execPath, args: [join(folder, '_npx', 'a1', 'opensend.js')] } },
      { env: { PATH: '' }, self: { command: process.execPath, args: [join(folder, 'bunx-501-cli', 'opensend.js')] } },
      { env: { PATH: '' }, temp: folder, self: { command: process.execPath, args: [script] } },
      { env: { PATH: '' }, self: { command: process.execPath, args: [script] } },
    ]
    for (const client of CLI_MCP_CLIENTS) {
      for (const launch of launches) {
        const run = terminal(fetch, launch)
        expect(await runCli(['mcp', 'config', client.id], run.io)).toBe(0)
        texts.push([`mcp config ${client.id}`, [...run.out, ...run.err].join('\n')])
      }
    }
    for (const argv of [['--help'], ['mcp'], ['login', '--help'], ['help', 'mcp']]) {
      const run = terminal(fetch, { tty: true })
      await runCli(argv, run.io)
      texts.push([argv.join(' '), [...run.out, ...run.err].join('\n')])
    }
    for (const [where, text] of texts) {
      expect({ where, run: bareRun.exec(text)?.[0] ?? null, install: bareInstall.exec(text)?.[0] ?? null }).toEqual({
        where,
        run: null,
        install: null,
      })
    }
    for (const sample of [`npx ${CLI_BIN} --help`, `npx -y ${CLI_BIN}@1.1.0 mcp serve`, `bunx ${CLI_BIN}`]) {
      expect({ sample, found: bareRun.test(sample) }).toEqual({ sample, found: true })
    }
    for (const sample of [`npm install --global ${CLI_BIN}`, `npm i -g ${CLI_BIN}`, `bun add -g ${CLI_BIN}`, `yarn global add ${CLI_BIN}`]) {
      expect({ sample, found: bareInstall.test(sample) }).toEqual({ sample, found: true })
    }
    for (const sample of [`npx -y ${CLI_PACKAGE} mcp serve`, `npm install --global ${CLI_PACKAGE}`, `bunx -p ${CLI_PACKAGE} ${CLI_BIN} --help`]) {
      expect({ sample, found: bareRun.test(sample) || bareInstall.test(sample) }).toEqual({ sample, found: false })
    }
  })

  test('bundles into one minified file that answers as the source does', async () => {
    const root = join(import.meta.dir, '../../../packages/cli')
    const script: string = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).scripts['cli:bundle']
    expect(script).toContain('--minify-whitespace --minify-syntax')
    const folder = realpathSync(mkdtempSync(join(HOMES, 'bundle-')))
    const bundle = join(folder, 'opensend.js')
    writeFileSync(join(folder, 'package.json'), '{"type":"module"}')
    const [build = ''] = script.split(' && ')
    const command = build
      .replace('bun build', `'${process.execPath}' build`)
      .replace('--outfile=package/opensend.js', `--outfile='${bundle}'`)
    expect(Bun.spawnSync(['sh', '-c', command], { cwd: root }).exitCode).toBe(0)
    const text = readFileSync(bundle, 'utf8')
    expect(text.split('\n')[0]).toBe('#!/usr/bin/env node')
    expect(text).not.toContain('../../apps/')
    expect(text).not.toMatch(/^\/\/ /m)
    const runtime = Bun.which('node') ?? process.execPath
    const home = mkdtempSync(join(HOMES, 'bundle-home-'))
    mkdirSync(join(folder, 'bin'))
    symlinkSync(bundle, join(folder, 'bin', CLI_BIN))
    const env = { PATH: join(folder, 'bin'), HOME: home }
    const commands = [['--help'], ['commands'], ['completion', 'zsh'], ['mcp', 'config', 'cursor'], ['domains', 'list', '--all', '--dry-run']]
    for (const argv of commands) {
      const ran = Bun.spawnSync([runtime, bundle, ...argv], { env, cwd: home })
      const source = terminal(fetch, { home, env, self: { command: runtime, args: [bundle] } })
      const exit = await runCli(argv, source.io)
      expect({ argv, exit: ran.exitCode, out: ran.stdout.toString() }).toEqual({ argv, exit, out: `${source.out.join('\n')}\n` })
    }
  })
})
