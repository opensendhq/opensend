import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as sdk from '@open-send/sdk'
import { createOpenSend, verifyWebhook } from '@open-send/sdk'
import { runCli } from '@open-send/cli/run'
import { OPENSEND_ERROR_CODES as sdkCodes } from '@open-send/sdk/constants/client'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_MCP_CHECK_KEY } from '#api/constants/dashboard'
import { DASHBOARD_CLI_SESSIONS, DASHBOARD_CLI_SESSIONS_FILE } from '#api/constants/dashboard-cli-sessions'
import {
  DASHBOARD_DOCS_CONTINUE,
  DASHBOARD_DOCS_FACTS_FILE,
  DASHBOARD_DOCS_INDEX_FILE,
  DASHBOARD_DOCS_METHODS_FOLDER,
  DASHBOARD_DOCS_RESOURCES_FILE,
  DASHBOARD_DOCS_RESOURCE_ORDER,
  DASHBOARD_DOCS_SAMPLES_FOLDER,
  DASHBOARD_DOCS_STARTER_PICKS,
  DASHBOARD_DOCS_STARTERS_FILE,
} from '#api/constants/dashboard-docs'
import { DASHBOARD_DOCS_MOVES_FILE } from '#api/constants/dashboard-docs-moves'
import { DASHBOARD_DOCS_STACKS, DASHBOARD_DOCS_STACKS_FILE } from '#api/constants/dashboard-docs-stacks'
import {
  DASHBOARD_DOCS_API_URL,
  DASHBOARD_DOCS_NOW,
  DASHBOARD_DOCS_SNIPPET_FILES,
} from '#api/constants/dashboard-docs-world'
import {
  DASHBOARD_NAMESPACES,
  DASHBOARD_SCOPES,
  DASHBOARD_WEBHOOK_EVENTS,
} from '#api/constants/dashboard-sets'
import { mcpAddressOf } from '#api/constants/mcp-address'
import {
  PRODUCT_API_URL,
  PRODUCT_CLASS,
  PRODUCT_CRATE,
  PRODUCT_NAME,
  PRODUCT_PACKAGE,
  PRODUCT_SLUG,
} from '#api/constants/product-config'
import { shownToModel } from '#api/lib/dashboard/ask'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
import { docsMethodFiles } from '#api/lib/dashboard/docs-method-files'
import {
  cliSessionsFile,
  docsFactsFile,
  docsIndexFile,
  docsMovesFile,
  docsResourcesFile,
  docsStacksFile,
  docsStartersFile,
} from '#api/lib/dashboard/docs-reference'
import { dashboardMethods, dashboardToolMethods } from '#api/lib/dashboard/methods'
import { webhookSignature } from '#api/lib/dashboard/webhook-delivery'
import { cliSessionsRun } from '#api/testing/cli-sessions'
import {
  builtDocsReference,
  docsMovesRead,
  docsSnippetPath,
  docsStackPath,
  docsStacksRead,
} from '#api/testing/docs-reference'
import { docsWorld, docsWorldFor } from '#api/testing/docs-world'
import type { DashboardDocsMethod } from '#api/types/interfaces/dashboard-docs'

const GENERATED = resolve(dirname(fileURLToPath(import.meta.url)), '../../../packages/app/constants')
const PERSON_ONLY = [
  'workspace.create',
  'account.update',
  'account.edit',
  'account.verify',
  'account.remove',
  'account.inspect',
  'account.join',
  'account.decline',
  'members.inspect',
  'members.edit',
  'billing.inspect',
  'billing.edit',
  'billing.update',
  'workspace.close',
  'workspace.inspect',
  'workspace.edit',
  'server.update',
  'domains.claim',
  'ask.chats',
  'ask.chat',
  'ask.save',
  'ask.forget',
]
const AsyncFunction = Object.getPrototypeOf(async () => undefined).constructor as new (
  ...args: string[]
) => (...args: unknown[]) => Promise<unknown>

const reference = await builtDocsReference()
const sessions = await cliSessionsRun()
const documented: DashboardDocsMethod[] = Object.values(reference.methods).flat()
const withKey = documented.filter((method) => !method.signedIn)

const wordsOf = (command: string, name: string): string[] => {
  const shell = Bun.spawnSync({
    cmd: ['sh', '-c', `${name}() { printf '%s\\0' "$@"; }\n${command}`],
    env: { OPENSEND_API_URL: DASHBOARD_DOCS_API_URL, OPENSEND_API_KEY: 'the-key', PATH: process.env.PATH ?? '' },
  })
  expect(shell.exitCode).toBe(0)
  return shell.stdout.toString().split('\0').slice(0, -1)
}

const curlRequestOf = (command: string, key: string): Request => {
  const words = wordsOf(command, 'curl')
  const headers = new Headers()
  let verb = 'GET'
  let url = ''
  let body: string | undefined
  for (let index = 0; index < words.length; index += 1) {
    const word = words[index]!
    if (word === '-X') verb = words[++index]!
    else if (word === '-d') body = words[++index]!
    else if (word === '-H') {
      const [name, ...rest] = words[++index]!.split(': ')
      headers.set(name!, rest.join(': ').replace('the-key', key))
    } else url = word
  }
  const init: RequestInit = { method: verb, headers }
  if (body !== undefined) init.body = body
  return new Request(url, init)
}

const toolWordingOf = (name: string): string | undefined =>
  dashboardToolMethods().find((method) => method.name === name)?.asTool?.description

describe('the docs reference', () => {
  test('the generated files are what the method list builds today', () => {
    expect(readFileSync(resolve(GENERATED, DASHBOARD_DOCS_INDEX_FILE), 'utf8')).toBe(docsIndexFile(reference))
    expect(readFileSync(resolve(GENERATED, DASHBOARD_DOCS_RESOURCES_FILE), 'utf8')).toBe(docsResourcesFile(reference))
    expect(readFileSync(resolve(GENERATED, DASHBOARD_DOCS_FACTS_FILE), 'utf8')).toBe(docsFactsFile(reference))
    const methodFiles = docsMethodFiles(reference)
    for (const [file, text] of Object.entries(methodFiles)) {
      expect({ file, same: readFileSync(resolve(GENERATED, file), 'utf8') === text }).toEqual({ file, same: true })
    }
    for (const folder of [DASHBOARD_DOCS_METHODS_FOLDER, DASHBOARD_DOCS_SAMPLES_FOLDER]) {
      expect(readdirSync(resolve(GENERATED, folder)).filter((name) => !methodFiles[`${folder}/${name}`])).toEqual([])
    }
    expect(readFileSync(resolve(GENERATED, DASHBOARD_DOCS_STARTERS_FILE), 'utf8')).toBe(docsStartersFile(reference))
    expect(readFileSync(resolve(GENERATED, DASHBOARD_DOCS_STACKS_FILE), 'utf8')).toBe(docsStacksFile(docsStacksRead()))
    expect(readFileSync(resolve(GENERATED, DASHBOARD_DOCS_MOVES_FILE), 'utf8')).toBe(docsMovesFile(docsMovesRead()))
    expect(readFileSync(resolve(GENERATED, DASHBOARD_CLI_SESSIONS_FILE), 'utf8')).toBe(cliSessionsFile(sessions))
  })

  test('every framework sample is printed, and names the package, the class and the address of the product', () => {
    const sources = new Set(DASHBOARD_DOCS_STACKS.flatMap((stack) => stack.files.map((file) => file.source)))
    expect(readdirSync(docsStackPath('')).sort()).toEqual([...sources].sort())
    for (const [id, stack] of Object.entries(docsStacksRead())) {
      const text = Object.values(stack.files).join('\n')
      expect({ id, named: [PRODUCT_PACKAGE, PRODUCT_CLASS, PRODUCT_CRATE, PRODUCT_API_URL].some((name) => text.includes(name)) }).toEqual({ id, named: true })
      expect((text.match(/https:\/\/api\.[a-z.]+/g) ?? []).filter((address) => address !== PRODUCT_API_URL)).toEqual([])
    }
  })

  test('the ready-made templates the site shows are drawn whole and load nothing from elsewhere', () => {
    expect(reference.starters.items.map((item) => item.id)).toEqual(DASHBOARD_DOCS_STARTER_PICKS.map((pick) => pick.id))
    expect(reference.starters.total).toBeGreaterThan(reference.starters.items.length)
    for (const item of reference.starters.items) {
      expect(item.html.startsWith('<!DOCTYPE html')).toBe(true)
      expect(item.html.includes('<img')).toBe(false)
      expect(item.name).not.toBe('')
    }
  })

  test('every method is documented once, under its resource', () => {
    expect(documented.map((method) => method.name).sort()).toEqual(dashboardMethods().map((method) => method.name).sort())
    expect([...DASHBOARD_DOCS_RESOURCE_ORDER].sort()).toEqual(Object.values(DASHBOARD_NAMESPACES).sort())
    for (const resource of reference.index.resources) {
      expect(resource.title).not.toBe('')
      expect(resource.summary).not.toBe('')
      expect(resource.methods.map((method) => method.name)).toEqual(reference.methods[resource.id]!.map((method) => method.name))
      expect(resource.methods.length).toBeGreaterThan(0)
    }
  })

  test('every parameter and every returned field has a type and a description', () => {
    const bare = documented.flatMap((method) =>
      [...method.input.map((field) => ({ field, side: 'input' })), ...method.output.map((field) => ({ field, side: 'output' }))]
        .filter(({ field }) => !field.description.trim() || !field.type.trim())
        .map(({ field, side }) => `${method.name} ${side} ${field.path}`),
    )
    expect(bare).toEqual([])
    for (const method of documented) {
      expect(method.description.trim()).not.toBe('')
      expect(method.output.length).toBeGreaterThan(0)
    }
  })

  test('a field that takes one of a set lists the whole set', () => {
    const list = documented.find((method) => method.name === 'emails.list')!
    const status = list.input.find((field) => field.path === 'status')!
    expect(status.values).toContain('bounced')
    expect(status.values).toContain('scheduled')
    const send = documented.find((method) => method.name === 'emails.send')!
    expect(send.input.find((field) => field.path === 'to')).toMatchObject({ type: 'string | string[]', required: true })
    expect(send.input.find((field) => field.path === 'to')!.note).toBeUndefined()
    expect(send.input.find((field) => field.path === 'from')!.note).toBe('Up to 500 characters.')
    expect(send.input.find((field) => field.path === 'attachments[].filename')).toMatchObject({ depth: 1, required: true })
    expect(send.input.find((field) => field.path === 'tags')!.type).toBe('Record<string, string>')
    expect(send.output.find((field) => field.path === 'object')).toMatchObject({ type: '"email"', description: 'Always `email`.' })
  })

  test('only the methods that answer a signed-in person alone are marked so', () => {
    expect(documented.filter((method) => method.signedIn).map((method) => method.name).sort()).toEqual([...PERSON_ONLY].sort())
  })

  test('an agent example exists exactly for the methods that are tools', () => {
    const tools = dashboardToolMethods().map((method) => method.name).sort()
    expect(documented.filter((method) => method.example.mcp !== null).map((method) => method.name).sort()).toEqual(tools)
    expect(documented.filter((method) => method.tool !== null).map((method) => method.name).sort()).toEqual(tools)
  })

  test('the SDK example of every method returns the documented answer', async () => {
    expect(sdk).toHaveProperty(PRODUCT_NAME)
    for (const method of withKey) {
      const world = await docsWorldFor(method.name)
      const client = createOpenSend(world.key, { baseUrl: DASHBOARD_DOCS_API_URL, fetch: world.through(false) })
      const answer = await new AsyncFunction(PRODUCT_SLUG, `return ${method.example.sdk}`)(client)
      expect({ name: method.name, answer }).toEqual({ name: method.name, answer: JSON.parse(method.example.response) })
    }
  })

  test('the curl example of every method is valid shell and returns the documented answer', async () => {
    for (const method of withKey) {
      const world = await docsWorldFor(method.name)
      const request = curlRequestOf(method.example.curl, world.key)
      expect(request.method).toBe(method.verb)
      const answer = await world.through(false)(request)
      expect({ name: method.name, answer: await answer.json() }).toEqual({ name: method.name, answer: JSON.parse(method.example.response) })
    }
  })

  test('the curl example keeps the shape the request tester on the docs pages reads', () => {
    for (const method of documented) {
      const [first = '', ...rest] = method.example.curl.split(DASHBOARD_DOCS_CONTINUE)
      expect({ name: method.name, first }).toEqual({
        name: method.name,
        first: expect.stringMatching(/^curl( -X [A-Z]+)? "\$OPENSEND_API_URL\/v1[^"]*"$/),
      })
      const body = rest.find((line) => line.startsWith('-d '))
      expect({ name: method.name, body: Boolean(body) }).toEqual({ name: method.name, body: !['GET', 'DELETE'].includes(method.verb) })
      if (!body) continue
      const inner = body.slice("-d '".length, -1)
      expect({ name: method.name, quoted: body.startsWith("-d '") && body.endsWith("'") }).toEqual({ name: method.name, quoted: true })
      expect({ name: method.name, quote: inner.includes("'") }).toEqual({ name: method.name, quote: false })
      expect(typeof JSON.parse(inner)).toBe('object')
    }
  })

  test('the CLI example of every method is valid shell and prints the documented answer', async () => {
    const commands = withKey.filter((documentedMethod) => documentedMethod.example.cli !== null)
    expect(commands).toHaveLength(withKey.filter((documentedMethod) => documentedMethod.tool !== null).length)
    for (const method of commands) {
      const world = await docsWorldFor(method.name)
      const out: string[] = []
      const err: string[] = []
      const code = await runCli(wordsOf(method.example.cli!, 'opensend'), {
        out: (text) => out.push(text),
        err: (text) => err.push(text),
        env: { OPENSEND_API_KEY: world.key, OPENSEND_API_URL: DASHBOARD_DOCS_API_URL },
        home: '/nowhere',
        fetch: world.through(false),
      })
      expect({ name: method.name, code, err }).toEqual({ name: method.name, code: 0, err: [] })
      expect({ name: method.name, answer: JSON.parse(out.join('\n')) }).toEqual({ name: method.name, answer: JSON.parse(method.example.response) })
      expect(method.example.cli!.startsWith(method.command!)).toBe(true)
    }
  })

  test('the agent example of every tool returns the documented answer over MCP', async () => {
    for (const method of withKey.filter((documentedMethod) => documentedMethod.example.mcp !== null)) {
      const world = await docsWorldFor(method.name)
      const answer = await world.through(false)(mcpAddressOf(DASHBOARD_DOCS_API_URL), {
        method: 'POST',
        headers: { authorization: `Bearer ${world.key}`, 'content-type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: JSON.parse(method.example.mcp!) }),
      })
      const body = (await answer.json()) as any
      expect({ name: method.name, isError: body.result?.isError, answer: body.result?.structuredContent }).toEqual({
        name: method.name,
        isError: false,
        answer: JSON.parse(method.example.response),
      })
    }
  })

  test('the assistant reaches every tool through the MCP layer and is shown the documented answer', async () => {
    const tools = withKey.filter((documentedMethod) => documentedMethod.example.mcp !== null)
    expect(tools).toHaveLength(dashboardToolMethods().length)
    const previewed = new Set(
      dashboardToolMethods().flatMap((method) => (method.asToolPreview ? [method.name] : [])),
    )
    expect(previewed.size).toBeGreaterThan(0)
    for (const method of tools) {
      const call = JSON.parse(method.example.mcp!)
      const script = [
        { text: '', tool: call.name, args: call.arguments },
        { text: 'Done.', tool: null, args: {} },
      ]
      const asked = await docsWorldFor(method.name, script)
      const ask = async (world: typeof asked, body: unknown) => {
        const answer = await world.through(false)(`${DASHBOARD_DOCS_API_URL}${API_PATHS.DASHBOARD_ASK}`, {
          method: 'POST',
          headers: { authorization: `Bearer ${world.key}`, 'content-type': 'application/json' },
          body: JSON.stringify(body),
        })
        return { status: answer.status, body: (await answer.json()) as any }
      }
      const first = await ask(asked, { messages: [{ role: 'user', text: method.title }] })
      expect({ name: method.name, status: first.status }).toEqual({ name: method.name, status: 200 })
      const documentedAnswer = JSON.parse(method.example.response)
      if (method.effect === 'read') {
        expect({ name: method.name, steps: first.body.steps, proposal: first.body.proposal }).toEqual({
          name: method.name,
          steps: [{ call: method.name, title: method.title, ok: true }],
          proposal: null,
        })
        const shown = (asked.prompts[1] as any[])
          .filter((message) => message.role === 'tool')
          .flatMap((message) => message.content)
          .filter((part) => part.toolName !== 'open_tools')
          .map((part) => part.output.value)
        expect({ name: method.name, shown }).toEqual({
          name: method.name,
          shown: [JSON.parse(JSON.stringify(shownToModel(documentedAnswer)))],
        })
        continue
      }
      const { shown, input, ...proposal } = first.body.proposal
      expect({ name: method.name, steps: first.body.steps, proposal }).toEqual({
        name: method.name,
        steps: [],
        proposal: {
          call: method.name,
          title: method.title,
          description: toolWordingOf(method.name) ?? method.description,
          effect: method.effect,
        },
      })
      const previews = previewed.has(method.name)
      expect({ name: method.name, shown: shown !== undefined }).toEqual({ name: method.name, shown: previews })
      if (previews) expect(input).toMatchObject(call.arguments)
      else expect(input).toEqual(call.arguments)
      const confirmed = await docsWorldFor(method.name, script)
      const done = await ask(confirmed, { messages: [], run: { call: first.body.proposal.call, input: first.body.proposal.input } })
      expect({ name: method.name, status: done.status, result: done.body.result }).toEqual({
        name: method.name,
        status: 200,
        result: documentedAnswer,
      })
      expect(confirmed.prompts).toHaveLength(0)
    }
  })

  test('a key is refused by the methods that are for a signed-in person', async () => {
    for (const method of documented.filter((documentedMethod) => documentedMethod.signedIn)) {
      const world = await docsWorld()
      const answer = await world.through(false)(curlRequestOf(method.example.curl, world.key))
      expect({ name: method.name, status: answer.status }).toEqual({ name: method.name, status: 403 })
    }
  })

  test('every scope says what it opens, who has it and which methods need it', () => {
    expect(reference.index.scopes.map((scope) => scope.id).sort()).toEqual(Object.values(DASHBOARD_SCOPES).sort())
    for (const scope of reference.index.scopes) {
      expect(scope.description).not.toBe('')
      expect(scope.methods.length).toBeGreaterThan(0)
      expect(scope.access).toContain('full')
      expect(scope.roles).toContain('owner')
    }
    expect(reference.index.scopes.find((scope) => scope.id === 'emails:send')!.access).toEqual(['full', 'sending'])
    expect(reference.index.scopes.find((scope) => scope.id === 'domains:write')!.roles).toEqual(['owner', 'admin'])
  })

  test('every error a method can answer with is listed with its status', () => {
    const codes = reference.index.errors.map((error) => error.code)
    expect(new Set(codes).size).toBe(codes.length)
    expect(codes).toContain('domain_taken')
    expect(codes).toContain('workspace_paid')
    for (const error of [...reference.index.errors, ...reference.index.kinds]) {
      expect(error.message).not.toBe('')
      expect(error.status).toBeGreaterThanOrEqual(400)
    }
    expect(reference.index.kinds.find((kind) => kind.code === 'validation_error')).toMatchObject({ status: 422 })
  })

  test('every webhook event has a payload the real code produced', () => {
    expect(reference.index.events.map((event) => event.type).sort()).toEqual(Object.values(DASHBOARD_WEBHOOK_EVENTS).sort())
    for (const event of reference.index.events) {
      const payload = JSON.parse(event.payload)
      expect(payload.type).toBe(event.type)
      expect(payload.id).toMatch(/^evt_/)
      expect(typeof payload.createdAt).toBe('string')
      expect(event.description).not.toBe('')
    }
  })

  test('the signed delivery in the webhooks guide verifies with the SDK', async () => {
    const { headers, body, secret } = reference.index.delivery
    const event = await verifyWebhook({
      payload: body,
      signature: headers[sdk.OPENSEND_SIGNATURE_HEADER],
      secret,
      now: DASHBOARD_DOCS_NOW,
    })
    expect(event.type).toBe('email.delivered')
    await expect(
      verifyWebhook({ payload: `${body} `, signature: headers[sdk.OPENSEND_SIGNATURE_HEADER], secret, now: DASHBOARD_DOCS_NOW }),
    ).rejects.toThrow()
  })

  test('every documented command is one the command line lists, and only the tools have one', async () => {
    const out: string[] = []
    await runCli(['commands', '--json'], { out: (text) => out.push(text), err: () => undefined, env: {}, home: '/nowhere' })
    const listed = (JSON.parse(out.join('\n')) as Array<{ command: string }>).map((row) => row.command)
    expect(documented.flatMap((method) => (method.command === null ? [] : [method.command])).sort()).toEqual([...listed].sort())
    for (const method of documented) {
      expect({ name: method.name, command: method.command === null }).toEqual({ name: method.name, command: method.tool === null })
    }
  })
})

const ranInWorld = async (file: string, tail: string = '') => {
  const world = await docsWorld()
  const kept = globalThis.fetch
  const logged: unknown[][] = []
  const source = new Bun.Transpiler({ loader: 'ts' }).transformSync(readFileSync(docsSnippetPath(file), 'utf8'))
  const body = `${source.replace(/^import[^\n]*\n/gm, '').replace(/^export default /m, 'return ').replace(/^export /gm, '')}${tail}`
  const env: Record<string, string> = {
    OPENSEND_API_KEY: world.key,
    OPENSEND_API_URL: DASHBOARD_DOCS_API_URL,
    WEBHOOK_SECRET: reference.index.delivery.secret,
  }
  const previous = { key: process.env.OPENSEND_API_KEY, url: process.env.OPENSEND_API_URL }
  process.env.OPENSEND_API_KEY = env.OPENSEND_API_KEY
  process.env.OPENSEND_API_URL = env.OPENSEND_API_URL
  globalThis.fetch = world.through(false) as typeof fetch
  try {
    const result = await new AsyncFunction('console', 'process', ...Object.keys(sdk), body)(
      { log: (...args: unknown[]) => void logged.push(args) },
      { env },
      ...Object.values(sdk),
    )
    return { result: result as any, logged, world }
  } finally {
    globalThis.fetch = kept
    for (const [name, value] of Object.entries({ OPENSEND_API_KEY: previous.key, OPENSEND_API_URL: previous.url })) {
      if (value === undefined) delete process.env[name]
      else process.env[name] = value
    }
  }
}

describe('the code in the guides', () => {
  test('the snippets shown are the files that are checked and run here', () => {
    for (const [name, file] of Object.entries(DASHBOARD_DOCS_SNIPPET_FILES)) {
      const shown = reference.index.snippets[name as keyof typeof reference.index.snippets]
      expect({ name, shown }).toEqual({ name, shown: readFileSync(docsSnippetPath(file), 'utf8').trimEnd() })
      expect(shown).not.toBe('')
    }
  })

  test('making a client reads the key and the address from the environment', async () => {
    const setup = await ranInWorld(DASHBOARD_DOCS_SNIPPET_FILES.sdkSetup, '\nreturn opensend.account.get()')
    expect(setup.result.kind).toBe('key')
    const options = await ranInWorld(DASHBOARD_DOCS_SNIPPET_FILES.sdkOptions, '\nreturn opensend')
    expect(typeof options.result.domains.list).toBe('function')
  })

  test('the first email program sends and prints the id and the status', async () => {
    const { logged } = await ranInWorld(DASHBOARD_DOCS_SNIPPET_FILES.firstEmail)
    expect(logged).toEqual([['em_10', 'queued']])
  })

  test('the calls on the SDK page all work as written', async () => {
    const { logged } = await ranInWorld(DASHBOARD_DOCS_SNIPPET_FILES.sdkCalls)
    expect(logged).toEqual([[1, 'opened', '2026-12-05T09:00:00.000Z', 'em_10']])
  })

  test('the error example catches the refusal it names', async () => {
    const { logged } = await ranInWorld(DASHBOARD_DOCS_SNIPPET_FILES.sdkErrors)
    expect(logged).toHaveLength(1)
    expect(logged[0]![0]).toBe('This workspace already has that domain.')
    expect(logged[0]![1]).toBe(409)
    expect(String(logged[0]![2])).toMatch(/^req_/)
  })

  test('a repeat with the same idempotency key answers with the first email', async () => {
    const { logged } = await ranInWorld(DASHBOARD_DOCS_SNIPPET_FILES.sdkIdempotent)
    expect(logged).toEqual([[true]])
  })

  test('the webhook handler takes a signed request and refuses a changed one', async () => {
    const { result: handler } = await ranInWorld(DASHBOARD_DOCS_SNIPPET_FILES.webhookHandler)
    const { body, secret } = reference.index.delivery
    const signed = async (payload: string) =>
      new Request('https://example.com/hooks/mail', {
        method: 'POST',
        headers: { [sdk.OPENSEND_SIGNATURE_HEADER]: await webhookSignature(secret, body, Date.now()) },
        body: payload,
      })
    const taken = await handler.fetch(await signed(body))
    expect({ status: taken.status, text: await taken.text() }).toEqual({ status: 200, text: 'ok' })
    const refused = await handler.fetch(await signed(`${body} `))
    expect(refused.status).toBe(400)
  })

  test('the branch example sends each person down the path of their plan', async () => {
    const tail = `
const id = await welcomeByPlan('Acme <hello@mail.example.com>')
await opensend.events.send({ name: 'plan.chosen', email: 'ada@example.com', data: { plan: 'team' } })
await opensend.events.send({ name: 'plan.chosen', email: 'grace@example.com', data: { plan: 'starter' } })
const runs = await opensend.runs.list({ automationId: id })
const taken = []
for (const each of runs.data) {
  const run = await opensend.runs.get(each.id, { automationId: id })
  const email = await opensend.emails.get(run.steps[1].emailId)
  taken.push([each.email, run.steps[0].outcome, run.steps[0].detail, email.subject])
}
return { taken: taken.sort() }`
    const { logged, result } = await ranInWorld(DASHBOARD_DOCS_SNIPPET_FILES.branchByPlan, tail)
    expect(logged).toEqual([[4]])
    expect(result.taken).toEqual([
      ['ada@example.com', 'yes', 'Took the path Team.', 'Welcome to Team'],
      ['grace@example.com', 'no', 'No path matched.', 'Welcome'],
    ])
  })

  test('the payment example starts a flow once, however often the provider repeats itself', async () => {
    const tail = `
const flow = await opensend.automations.create({
  name: 'Failed payment',
  trigger: { kind: 'event', event: 'payment.failed' },
  steps: [{ id: 'notice', kind: 'send_email', from: 'Acme <hello@mail.example.com>', subject: 'Your payment did not go through', html: '<a href="{{pay_url}}">Pay now</a>' }],
})
await opensend.automations.publish(flow.id)
await paymentFailed('evt_1042', 'ada@example.com', 'https://pay.example.com/in_1042')
await paymentFailed('evt_1042', 'ada@example.com', 'https://pay.example.com/in_1042')
const runs = await opensend.runs.list({ automationId: flow.id })
const run = await opensend.runs.get(runs.data[0].id, { automationId: flow.id })
return { event: await opensend.events.get('payment.failed'), runs: runs.total, email: await opensend.emails.get(run.steps[0].emailId) }`
    const { logged, result } = await ranInWorld(DASHBOARD_DOCS_SNIPPET_FILES.eventFromPayment, tail)
    expect(logged).toEqual([[1], [1]])
    expect(result.event.received).toBe(1)
    expect(result.runs).toBe(1)
    expect(result.email).toMatchObject({ to: ['ada@example.com'], subject: 'Your payment did not go through' })
    expect(result.email.html).toContain('href="https://pay.example.com/in_1042"')
  })

  test('the receipt example sends one email for one order, however often it is called', async () => {
    const tail = `
const before = await opensend.emails.list()
const order = { id: '1042', email: 'ada@example.com', month: 'November', total: '$24.00' }
await sendReceipt(order)
await sendReceipt(order)
const after = await opensend.emails.list()
return { more: after.total - before.total, email: await opensend.emails.get('em_10') }`
    const { logged, result } = await ranInWorld(DASHBOARD_DOCS_SNIPPET_FILES.sendReceipt, tail)
    expect(logged).toEqual([['em_10', 'queued'], ['em_10', 'queued']])
    expect(result.more).toBe(1)
    expect(result.email).toMatchObject({ to: ['ada@example.com'], subject: 'Your receipt for November' })
    expect(result.email.html).toContain('$24.00')
  })

  test('the trial example writes three days before the end, also to someone who unsubscribed', async () => {
    const usedOf = (workspace: any): Record<string, number> =>
      Object.fromEntries(['transactional', 'marketing'].map((id) => [id, workspace.usage.find((each: any) => each.id === id).used]))
    const tail = `
const usedOf = ${usedOf}
const audience = await opensend.audiences.create({ name: 'Trials' })
const on = (email, day, status) => opensend.contacts.create({ audienceIds: [audience.id], email, status, firstName: 'Ada', properties: { trial_ends_at: day } })
await on('soon@trial.example.com', '2026-12-01', 'subscribed')
await on('left@trial.example.com', '2026-12-01', 'unsubscribed')
await on('later@trial.example.com', '2026-12-09', 'subscribed')
await trialEnding(audience.id)
return usedOf(await opensend.workspace.get())`
    const { result: before, world } = await ranInWorld(DASHBOARD_DOCS_SNIPPET_FILES.trialEnding, tail)
    const due = Date.UTC(2026, 10, 28, 9, 0, 30)
    await advanceAutomations(world.store, { ...world.ports, now: () => due })
    const client = createOpenSend(world.key, { baseUrl: DASHBOARD_DOCS_API_URL, fetch: world.through(false) })
    const sent = await client.emails.list({ q: '@trial.example.com' })
    expect(sent.data.flatMap((email) => email.to).sort()).toEqual(['left@trial.example.com', 'soon@trial.example.com'])
    expect(await client.emails.get(sent.data[0]!.id)).toMatchObject({ subject: 'Your trial ends in three days', text: 'Choose a plan to keep your workspace.' })
    const after = usedOf(await client.workspace.get())
    expect(after).toEqual({ ...before, transactional: before.transactional + 2 })
  })

  test('the design example makes a template whose HTML and text come from its blocks', async () => {
    const tail = `
const sent = await opensend.templates.render({ design: template.design, variables: { NAME: 'Ada', ORDER: '1042', TRACKING_URL: 'https://example.com/track/1042' } })
return { template, sent }`
    const { logged, result } = await ranInWorld(DASHBOARD_DOCS_SNIPPET_FILES.templateDesign, tail)
    expect(logged).toEqual([[['ORDER', 'NAME', 'TRACKING_URL'], 'Thanks, {{NAME}}\n\nYour order {{ORDER}} left our warehouse today.\n\nFollow your order {{TRACKING_URL}}']])
    expect(result.template.design.body[0].children.map((block: any) => block.id)).toEqual(['b0-0', 'b0-1', 'b0-2'])
    expect(result.template.html).toContain('<a href="{{TRACKING_URL}}"')
    expect(result.sent.html).toContain('<a href="https://example.com/track/1042"')
    expect(result.sent.text).toBe('Thanks, Ada\n\nYour order 1042 left our warehouse today.\n\nFollow your order https://example.com/track/1042')
  })

  test('the request bodies in the sending guide are accepted', async () => {
    for (const [name, check] of [
      ['sendAttachments', (email: any) => expect(email.attachments.map((file: any) => [file.filename, file.contentId])).toEqual([['invoice.pdf', null], ['note.txt', null], ['logo.png', 'logo']])],
      ['sendTemplate', (email: any) => expect(email.subject).toBe('Your receipt for November')],
    ] as const) {
      const world = await docsWorld()
      const client = createOpenSend(world.key, { baseUrl: DASHBOARD_DOCS_API_URL, fetch: world.through(false) })
      check(await client.emails.send(JSON.parse(reference.index.snippets[name])))
    }
  })

  test('every command line example on the page runs', async () => {
    for (const line of reference.index.snippets.cliCommands.split('\n')) {
      const world = await docsWorld()
      const out: string[] = []
      const err: string[] = []
      const code = await runCli(wordsOf(line, 'opensend'), {
        out: (text) => out.push(text),
        err: (text) => err.push(text),
        env: { OPENSEND_API_KEY: world.key, OPENSEND_API_URL: DASHBOARD_DOCS_API_URL },
        home: '/nowhere',
        fetch: world.through(false),
      })
      expect({ line, code, err }).toEqual({ line, code: 0, err: [] })
      expect(out.join('')).not.toBe('')
    }
  })

  test('every terminal session on the site ends as it says, and is the same each time', async () => {
    const ended = Object.fromEntries(Object.entries(sessions).map(([id, session]) => [id, session.exit]))
    expect(ended).toEqual({ ...Object.fromEntries(Object.keys(sessions).map((id) => [id, 0])), missing: 4 })
    for (const { typed, printed } of Object.values(sessions)) {
      expect(typed.startsWith(`${reference.index.cli.bin} `)).toBe(true)
      expect(printed).not.toBe('')
      expect(printed).not.toContain('/cli-sessions-')
    }
    for (const { id, columns } of DASHBOARD_CLI_SESSIONS) {
      expect({ id, wide: sessions[id]!.printed.split('\n').filter((line) => line.length > columns) }).toEqual({ id, wide: [] })
    }
    expect(await cliSessionsRun()).toEqual(sessions)
  })

  test('the release job on the page sends its mail, and only once when it runs twice', async () => {
    const world = await docsWorld()
    const job = Bun.YAML.parse(reference.index.snippets.cliRelease) as any
    const [step] = job.jobs.mail.steps
    expect(Object.keys(step.env)).toEqual(['OPENSEND_API_KEY', 'TAG', 'LINK'])
    const words = wordsOf(`TAG=v2.4.0; LINK=https://example.com/releases/v2.4.0; ${step.run}`, 'npx')
    expect(words.slice(0, 2)).toEqual(['--yes', reference.index.cli.package])
    const run = async () => {
      const out: string[] = []
      const err: string[] = []
      const code = await runCli(words.slice(2), {
        out: (text) => out.push(text),
        err: (text) => err.push(text),
        env: { OPENSEND_API_KEY: world.key, OPENSEND_API_URL: DASHBOARD_DOCS_API_URL },
        home: '/nowhere',
        fetch: world.through(false),
      })
      expect({ code, err }).toEqual({ code: 0, err: [] })
      return JSON.parse(out.join(''))
    }
    const first = await run()
    expect(first).toMatchObject({ status: 'queued', to: ['team@example.com'], subject: 'v2.4.0 is out' })
    expect((await run()).id).toBe(first.id)
  })

  test('the MCP request on the page calls the tool', async () => {
    const world = await docsWorld()
    for (const snippet of [reference.index.snippets.mcpCall, reference.index.snippets.mcpCheck]) {
      expect(snippet).toContain(`"${mcpAddressOf(DASHBOARD_DOCS_API_URL)}"`)
    }
    const answer = await world.through(false)(curlRequestOf(reference.index.snippets.mcpCall, world.key))
    const body = (await answer.json()) as any
    expect(body.result.isError).toBe(false)
    expect(body.result.structuredContent.data[0].name).toBe('news.example.com')
  })

  test('the check request on the page says the call would be taken, and runs nothing', async () => {
    const world = await docsWorld()
    const domains = async () =>
      ((await (await world.through(false)(`${DASHBOARD_DOCS_API_URL}${API_PATHS.DASHBOARD_DOMAINS}`, {
        headers: { authorization: `Bearer ${world.key}` },
      })).json()) as any).total
    const before = await domains()
    const answer = await world.through(false)(curlRequestOf(reference.index.snippets.mcpCheck, world.key))
    const body = (await answer.json()) as any
    expect(body.result.isError).toBe(false)
    expect(body.result.structuredContent).toBeUndefined()
    expect(await domains()).toBe(before)
    expect(reference.index.snippets.mcpCheck).toContain(`"${DASHBOARD_MCP_CHECK_KEY}":true`)
  })

  test('the names the pages print are the ones the SDK reads', () => {
    expect(reference.index.sdk.keyEnv).toBe('OPENSEND_API_KEY')
    expect(reference.index.sdk.urlEnv).toBe('OPENSEND_API_URL')
    expect(reference.index.sdk.codes.map((entry) => entry.code).sort()).toEqual(Object.values(sdkCodes).sort())
    expect(reference.index.cli.usage).toContain('Usage: opensend <command>')
    expect(reference.index.cli.usage).toContain('  login ')
    expect(reference.index.cli.mcpServe).toBe('opensend mcp serve')
  })
})
