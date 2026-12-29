import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { APP_PATHS } from '#api/constants/app-paths'
import { OPENAI_DOMAIN_PROOF } from '#api/constants/openai-domain'
import { PRODUCT_API_URL, PRODUCT_KEY_PREFIX, PRODUCT_MCP_URL, PRODUCT_NAME } from '#api/constants/product-config'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import type { DashboardEnv, DashboardPorts } from '#api/types/interfaces/dashboard'

const ORIGIN = 'https://api.opensend.test'
const APP = 'https://app.opensend.test'
const SITE = 'https://opensend.test'
const SECRET = 'a-test-secret-that-is-long-enough-for-signing'
const SIGNED_OUT: DashboardEnv = { COOKIE_DOMAIN: 'localhost' }
const DEMO: DashboardEnv = { DASHBOARD_DEMO: 'on', COOKIE_DOMAIN: 'localhost', APP_URL: APP }
const REDIRECT = 'http://localhost:33418/callback'
const CALLBACK = 'http://localhost:50000/callback'
const MCP_BEFORE = '/v1/mcp'

const encoded = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

const pkce = async () => {
  const verifier = encoded(crypto.getRandomValues(new Uint8Array(32)))
  const challenge = encoded(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))),
  )
  return { verifier, challenge }
}

const server = (signing: string = SECRET, apiUrl: string = ORIGIN) => {
  const store = memoryDashboardStore(demoSeed(Date.now()))
  const clock = { now: Date.now() }
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    sign: (value) => signedWith(signing, value),
    apiUrl,
    appUrl: APP,
    siteUrl: SITE,
  }
  const app = dashboardGroupApp({ store: () => store, ports: () => ports, auth: () => null, platform: () => null })
  const call = (path: string, init: RequestInit = {}, env: DashboardEnv = SIGNED_OUT) =>
    app.fetch(new Request(path.startsWith('http') ? path : `${ORIGIN}${path}`, init), env)
  const json = (path: string, body: unknown, env: DashboardEnv = SIGNED_OUT) =>
    call(path, { method: 'POST', headers: { 'content-type': 'application/json', origin: APP }, body: JSON.stringify(body) }, env)
  const register = async (name: string, redirects: string[] = [REDIRECT]) => {
    const answer = await json(API_PATHS.DASHBOARD_OAUTH_REGISTER, { client_name: name, redirect_uris: redirects })
    return { status: answer.status, body: (await answer.json()) as Record<string, any> }
  }
  const authorize = (params: Record<string, string>) =>
    call(`${API_PATHS.DASHBOARD_OAUTH_AUTHORIZE}?${new URLSearchParams(params)}`, { redirect: 'manual' })
  const requestOf = (location: string) => new URL(location).searchParams.get('request') ?? ''
  const token = (params: Record<string, string>) =>
    call(API_PATHS.DASHBOARD_OAUTH_TOKEN, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(params).toString(),
    })
  const signIn = async (name: string = 'Claude Code', scope: string = '') => {
    const { body } = await register(name)
    const { verifier, challenge } = await pkce()
    const authorized = await authorize({
      response_type: 'code',
      client_id: body.client_id,
      redirect_uri: 'http://localhost:50000/callback',
      code_challenge: challenge,
      code_challenge_method: 'S256',
      state: 'xyz',
      ...(scope ? { scope } : {}),
    })
    return { clientId: body.client_id as string, verifier, request: requestOf(authorized.headers.get('location') ?? '') }
  }
  const approve = async (request: string, extra: Record<string, unknown> = {}) => {
    const answer = await json(API_PATHS.DASHBOARD_OAUTH_DECISION, { request, workspaceId: 'ws_demo', access: 'full', allow: true, ...extra }, DEMO)
    return { status: answer.status, body: (await answer.json()) as Record<string, any> }
  }
  const connect = async (name?: string) => {
    const { clientId, verifier, request } = await signIn(name)
    const code = new URL((await approve(request)).body.redirect).searchParams.get('code')!
    const issued = await token({ grant_type: 'authorization_code', code, code_verifier: verifier, client_id: clientId, redirect_uri: CALLBACK })
    return ((await issued.json()) as Record<string, string>).access_token!
  }
  const reach = async (key: string) =>
    (await call(API_PATHS.DASHBOARD_WORKSPACE, { headers: { authorization: `Bearer ${key}` } })).status
  const programs = async () =>
    (await store.list('api_keys', { workspaceId: 'ws_demo', filters: { personId: 'usr_demo' }, limit: 100, offset: 0 })).total
  return { store, clock, call, json, register, authorize, requestOf, token, signIn, approve, connect, reach, programs }
}

describe('signing in from a browser', () => {
  test('publishes where to sign in, and a refused MCP request says where to look', async () => {
    const { call } = server()
    const metadata = await call(API_PATHS.OAUTH_SERVER_METADATA, { headers: { origin: 'https://inspector.example' } })
    expect(metadata.headers.get('access-control-allow-origin')).toBe('*')
    expect(await metadata.json()).toMatchObject({
      issuer: ORIGIN,
      authorization_endpoint: `${ORIGIN}${API_PATHS.DASHBOARD_OAUTH_AUTHORIZE}`,
      token_endpoint: `${ORIGIN}${API_PATHS.DASHBOARD_OAUTH_TOKEN}`,
      registration_endpoint: `${ORIGIN}${API_PATHS.DASHBOARD_OAUTH_REGISTER}`,
      code_challenge_methods_supported: ['S256'],
      token_endpoint_auth_methods_supported: ['none'],
    })
    const resource = await call(API_PATHS.OAUTH_RESOURCE_METADATA_MCP)
    expect(await resource.json()).toMatchObject({ resource: `${ORIGIN}${API_PATHS.DASHBOARD_MCP}`, authorization_servers: [ORIGIN] })
    expect(await (await call(API_PATHS.OAUTH_RESOURCE_METADATA)).json()).toMatchObject({ resource: ORIGIN })

    const refused = await call(API_PATHS.DASHBOARD_MCP, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' })
    expect(refused.status).toBe(401)
    expect(refused.headers.get('www-authenticate')).toBe(`Bearer resource_metadata="${ORIGIN}${API_PATHS.OAUTH_RESOURCE_METADATA_MCP}"`)
    const preflight = await call(API_PATHS.DASHBOARD_OAUTH_TOKEN, { method: 'OPTIONS', headers: { origin: 'https://inspector.example', 'access-control-request-method': 'POST' } })
    expect(preflight.headers.get('access-control-allow-origin')).toBe('*')
  })

  test('answers MCP on a host of its own on our cloud, and nothing else there', async () => {
    const { store, call: at, connect } = server(SECRET, PRODUCT_API_URL)
    const list = { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' }

    for (const address of [PRODUCT_MCP_URL, `${PRODUCT_MCP_URL}/`]) {
      const refused = await at(address, list)
      expect(refused.status).toBe(401)
      expect(refused.headers.get('www-authenticate')).toBe(`Bearer resource_metadata="${PRODUCT_MCP_URL}${API_PATHS.OAUTH_RESOURCE_METADATA}"`)
    }
    expect((await at(PRODUCT_MCP_URL)).status).toBe(405)
    const resource = await at(`${PRODUCT_MCP_URL}${API_PATHS.OAUTH_RESOURCE_METADATA}`, { headers: { origin: 'https://inspector.example' } })
    expect(resource.headers.get('access-control-allow-origin')).toBe('*')
    expect(await resource.json()).toMatchObject({ resource: PRODUCT_MCP_URL, authorization_servers: [PRODUCT_API_URL], resource_name: PRODUCT_NAME })
    const signIn = await at(`${PRODUCT_MCP_URL}${API_PATHS.OAUTH_SERVER_METADATA}`)
    expect(await signIn.json()).toMatchObject({ issuer: PRODUCT_API_URL, token_endpoint: `${PRODUCT_API_URL}${API_PATHS.DASHBOARD_OAUTH_TOKEN}` })

    for (const path of [API_PATHS.DASHBOARD_HEALTH, API_PATHS.DASHBOARD_EMAILS, API_PATHS.DASHBOARD_MCP, MCP_BEFORE, API_PATHS.DASHBOARD_OPENAPI]) {
      expect({ path, status: (await at(`${PRODUCT_MCP_URL}${path}`)).status }).toEqual({ path, status: 404 })
    }
    const icon = await at(`${PRODUCT_MCP_URL}/favicon.ico`)
    expect(icon.status).toBe(302)
    expect(icon.headers.get('location')).toBe(`${SITE}/favicon.ico`)

    for (const path of [API_PATHS.DASHBOARD_MCP, API_PATHS.OAUTH_RESOURCE_METADATA_MCP, API_PATHS.MCP_FAVICON]) {
      expect({ path, status: (await at(`${PRODUCT_API_URL}${path}`, list)).status }).toEqual({ path, status: 404 })
    }
    expect((await at(`${PRODUCT_API_URL}${API_PATHS.DASHBOARD_HEALTH}`)).status).toBe(200)

    const key = await connect()
    const tools = await at(PRODUCT_MCP_URL, { ...list, headers: { ...list.headers, authorization: `Bearer ${key}` } })
    expect(tools.status).toBe(200)
    expect(((await tools.json()) as any).result.tools.length).toBeGreaterThan(50)
    const logs = await store.list('logs', { workspaceId: 'ws_demo', filters: {}, limit: 1, offset: 0 })
    expect(logs.rows[0]).toMatchObject({ path: API_PATHS.DASHBOARD_MCP, method: 'POST', status: 200 })
  })

  test('answers ChatGPT at an address of its own, with its own tools', async () => {
    const list = { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' }
    const copies = [
      { apiUrl: PRODUCT_API_URL, address: `${PRODUCT_MCP_URL}/chatgpt`, metadata: `${PRODUCT_MCP_URL}/.well-known/oauth-protected-resource/chatgpt` },
      { apiUrl: ORIGIN, address: `${ORIGIN}/mcp/chatgpt`, metadata: `${ORIGIN}/.well-known/oauth-protected-resource/mcp/chatgpt` },
    ]
    for (const { apiUrl, address, metadata } of copies) {
      const { store, call: at, connect } = server(SECRET, apiUrl)
      const refused = await at(address, list)
      expect(refused.status).toBe(401)
      expect(refused.headers.get('www-authenticate')).toBe(`Bearer resource_metadata="${metadata}"`)
      expect((await at(address)).status).toBe(405)
      const resource = await at(metadata, { headers: { origin: 'https://inspector.example' } })
      expect(resource.headers.get('access-control-allow-origin')).toBe('*')
      expect(await resource.json()).toMatchObject({ resource: address, authorization_servers: [apiUrl], resource_name: PRODUCT_NAME })

      const headers = { ...list.headers, authorization: `Bearer ${await connect('ChatGPT')}` }
      const answer = async (body: string) => (await (await at(address, { method: 'POST', headers, body })).json()) as any
      const names = (await answer(list.body)).result.tools.map((tool: any) => tool.name)
      expect(names).toContain('emails_send')
      expect(names).not.toContain('api_keys_create')
      const call = (name: string, input: unknown) => JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name, arguments: input } })
      expect((await answer(call('api_keys_create', { name: 'Mine' }))).error.message).toBe('There is no tool api_keys_create.')
      expect((await answer(call('domains_list', {}))).result.isError).toBe(false)
      const logs = await store.list('logs', { workspaceId: 'ws_demo', filters: {}, limit: 1, offset: 0 })
      expect(logs.rows[0]).toMatchObject({ path: API_PATHS.DASHBOARD_MCP, method: 'POST', status: 200, tool: 'domains_list' })
    }
    const { call: at } = server(SECRET, PRODUCT_API_URL)
    for (const path of [API_PATHS.DASHBOARD_MCP_CHATGPT, API_PATHS.OAUTH_RESOURCE_METADATA_MCP_CHATGPT]) {
      for (const host of [PRODUCT_API_URL, PRODUCT_MCP_URL]) {
        expect({ host, path, status: (await at(`${host}${path}`, list)).status }).toEqual({ host, path, status: 404 })
      }
    }
  })

  test('shows OpenAI the proof of the MCP host there and nowhere else', async () => {
    const { call: at } = server(SECRET, PRODUCT_API_URL)
    const proof = await at(`${PRODUCT_MCP_URL}${API_PATHS.OPENAI_DOMAIN_PROOF}`)
    expect(proof.status).toBe(OPENAI_DOMAIN_PROOF ? 200 : 404)
    expect(await proof.text()).toBe(OPENAI_DOMAIN_PROOF)
    expect((await at(`${PRODUCT_API_URL}${API_PATHS.OPENAI_DOMAIN_PROOF}`)).status).toBe(404)
  })

  test('answers no MCP at the address before it, with a key or without one', async () => {
    for (const apiUrl of [ORIGIN, PRODUCT_API_URL]) {
      const { call, connect } = server(SECRET, apiUrl)
      const list = { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' }
      const keyed = { ...list, headers: { ...list.headers, authorization: `Bearer ${await connect()}` } }
      for (const init of [list, keyed, {}]) {
        expect({ apiUrl, status: (await call(`${apiUrl}${MCP_BEFORE}`, init)).status }).toEqual({ apiUrl, status: 404 })
      }
      const metadata = `${apiUrl}${API_PATHS.OAUTH_RESOURCE_METADATA}${MCP_BEFORE}`
      expect({ apiUrl, status: (await call(metadata)).status }).toEqual({ apiUrl, status: 404 })
    }
  })

  test('registers a client without storing it, and refuses an unsafe address', async () => {
    const { register } = server()
    const made = await register('Claude Code')
    expect(made.status).toBe(201)
    expect(made.body).toMatchObject({ client_name: 'Claude Code', redirect_uris: [REDIRECT], token_endpoint_auth_method: 'none' })
    expect((await register('Cursor', ['cursor://anysphere.cursor-retrieval/oauth/callback'])).status).toBe(201)
    expect((await register('Web', ['https://claude.ai/api/mcp/auth_callback'])).status).toBe(201)
    for (const bad of [['http://evil.example/callback'], ['javascript:alert(1)'], ['https://x.example/cb#part'], [], ['not a url']]) {
      const refused = await register('Bad', bad)
      expect({ bad, status: refused.status, error: refused.body.error }).toEqual({ bad, status: 400, error: 'invalid_redirect_uri' })
    }
    expect((await register('\u0007Sneaky\u0000  name   ')).body.client_name).toBe('Sneaky name')
    const unsigned = server('')
    expect((await unsigned.register('Claude Code')).body.error).toBe('temporarily_unavailable')
  })

  test('sends the person to the consent page, and answers a broken request without leaving the API', async () => {
    const { register, authorize } = server()
    const { body } = await register('Claude Code')
    const { challenge } = await pkce()
    const good = { response_type: 'code', client_id: body.client_id, redirect_uri: 'http://localhost:61000/callback', code_challenge: challenge, code_challenge_method: 'S256', state: 'xyz' }
    const sent = await authorize(good)
    expect(sent.status).toBe(302)
    expect(sent.headers.get('location')!.startsWith(`${APP}${APP_PATHS.DASHBOARD_AUTHORIZE}?request=`)).toBe(true)

    expect((await authorize({ ...good, client_id: 'forged.abc' })).status).toBe(400)
    expect((await authorize({ ...good, redirect_uri: 'http://localhost:61000/elsewhere' })).status).toBe(400)
    const noPkce = await authorize({ ...good, code_challenge: '' })
    const back = new URL(noPkce.headers.get('location')!)
    expect([back.origin + back.pathname, back.searchParams.get('error'), back.searchParams.get('state')]).toEqual(['http://localhost:61000/callback', 'invalid_request', 'xyz'])
    const scope = new URL((await authorize({ ...good, scope: 'admin' })).headers.get('location')!)
    expect(scope.searchParams.get('error')).toBe('invalid_scope')
  })

  test('shows the request to the person, makes a key once they agree, and the key works', async () => {
    const { call, json, signIn, approve, token, store } = server()
    const { clientId, verifier, request } = await signIn('Claude Code')
    const viewed = await call(`${API_PATHS.DASHBOARD_OAUTH_REQUEST}?request=${encodeURIComponent(request)}`, {}, DEMO)
    expect(await viewed.json()).toMatchObject({
      client: 'Claude Code',
      redirectHost: 'localhost:50000',
      local: true,
      app: false,
      access: 'full',
      signedIn: true,
      workspaces: [{ id: 'ws_demo', allowed: true }],
    })
    const anonymous = await call(`${API_PATHS.DASHBOARD_OAUTH_REQUEST}?request=${encodeURIComponent(request)}`)
    expect(await anonymous.json()).toMatchObject({ signedIn: false, workspaces: [] })
    expect((await call(`${API_PATHS.DASHBOARD_OAUTH_REQUEST}?request=${encodeURIComponent(`${request}x`)}`)).status).toBe(400)

    expect((await json(API_PATHS.DASHBOARD_OAUTH_DECISION, { request, workspaceId: 'ws_demo', allow: true })).status).toBe(401)
    expect((await approve(request, { workspaceId: 'ws_other' })).status).toBe(403)
    const declined = await approve(request, { allow: false })
    expect(new URL(declined.body.redirect).searchParams.get('error')).toBe('access_denied')

    const agreed = await approve(request, { access: 'sending' })
    const callback = new URL(agreed.body.redirect)
    expect([callback.origin + callback.pathname, callback.searchParams.get('state')]).toEqual(['http://localhost:50000/callback', 'xyz'])
    const code = callback.searchParams.get('code')!

    const issued = await token({ grant_type: 'authorization_code', code, code_verifier: verifier, client_id: clientId, redirect_uri: 'http://localhost:50000/callback' })
    expect(issued.headers.get('cache-control')).toBe('no-store')
    const minted = (await issued.json()) as Record<string, string>
    expect(minted).toMatchObject({ token_type: 'Bearer', scope: 'sending' })
    expect(minted.access_token!.startsWith(PRODUCT_KEY_PREFIX)).toBe(true)

    const replay = await token({ grant_type: 'authorization_code', code, code_verifier: verifier, client_id: clientId, redirect_uri: 'http://localhost:50000/callback' })
    expect(await replay.json()).toMatchObject({ error: 'invalid_grant' })

    const tools = await call(API_PATHS.DASHBOARD_MCP, {
      method: 'POST',
      headers: { authorization: `Bearer ${minted.access_token}`, 'content-type': 'application/json' },
      body: '{"jsonrpc":"2.0","id":1,"method":"tools/list"}',
    })
    expect(((await tools.json()) as any).result.tools.length).toBeGreaterThan(0)
    const keys = await store.list('api_keys', { workspaceId: 'ws_demo', limit: 100, offset: 0 } as never)
    expect(keys.rows.find((row) => row.name === 'Claude Code')).toMatchObject({ access: 'sending', mode: 'live' })
  })

  test('refuses a wrong verifier, a stranger client and anything too old', async () => {
    const { signIn, approve, token, clock, call } = server()
    const first = await signIn()
    const code = new URL((await approve(first.request)).body.redirect).searchParams.get('code')!
    const wrong = await token({ grant_type: 'authorization_code', code, code_verifier: 'x'.repeat(43), client_id: first.clientId, redirect_uri: CALLBACK })
    expect(await wrong.json()).toMatchObject({ error: 'invalid_grant' })
    const burnt = await token({ grant_type: 'authorization_code', code, code_verifier: first.verifier, client_id: first.clientId, redirect_uri: CALLBACK })
    expect(await burnt.json()).toMatchObject({ error: 'invalid_grant' })

    const second = await signIn()
    const other = await signIn('Another app')
    const secondCode = new URL((await approve(second.request)).body.redirect).searchParams.get('code')!
    const stolen = await token({ grant_type: 'authorization_code', code: secondCode, code_verifier: second.verifier, client_id: other.clientId, redirect_uri: CALLBACK })
    expect(await stolen.json()).toMatchObject({ error: 'invalid_grant' })

    const late = await signIn()
    const lateCode = new URL((await approve(late.request)).body.redirect).searchParams.get('code')!
    clock.now += 6 * 60_000
    const expired = await token({ grant_type: 'authorization_code', code: lateCode, code_verifier: late.verifier, client_id: late.clientId, redirect_uri: CALLBACK })
    expect(await expired.json()).toMatchObject({ error: 'invalid_grant' })
    clock.now += 6 * 60_000
    expect((await approve(late.request)).status).toBe(400)
    expect((await call(`${API_PATHS.DASHBOARD_OAUTH_REQUEST}?request=${encodeURIComponent(late.request)}`, {}, DEMO)).status).toBe(400)
    expect(await (await token({ grant_type: 'client_credentials' })).json()).toMatchObject({ error: 'unsupported_grant_type' })
  })

  test('never sends the browser to an address on the internet before the person decides', async () => {
    const { register, authorize, approve, requestOf } = server()
    const web = 'https://claude.ai/api/mcp/auth_callback'
    const { body } = await register('Claude', [web])
    const { challenge } = await pkce()
    const good = { response_type: 'code', client_id: body.client_id, redirect_uri: web, code_challenge: challenge, code_challenge_method: 'S256', state: 'xyz' }
    const sent = await authorize(good)
    expect(sent.status).toBe(302)
    expect(sent.headers.get('location')!.startsWith(`${APP}${APP_PATHS.DASHBOARD_AUTHORIZE}?request=`)).toBe(true)
    const broken = [
      { params: { ...good, code_challenge: '' }, error: 'invalid_request' },
      { params: { ...good, code_challenge_method: 'plain' }, error: 'invalid_request' },
      { params: { ...good, state: 'x'.repeat(2000) }, error: 'invalid_request' },
      { params: { ...good, scope: 'admin' }, error: 'invalid_scope' },
      { params: { ...good, response_type: 'token' }, error: 'unsupported_response_type' },
    ]
    for (const { params, error } of broken) {
      const answer = await authorize(params)
      expect({ error, status: answer.status, location: answer.headers.get('location'), body: await answer.json() }).toEqual({
        error,
        status: 400,
        location: null,
        body: { error, error_description: expect.any(String) },
      })
    }
    const app = 'cursor://anysphere.cursor-retrieval/oauth/callback'
    const native = await register('Cursor', [app])
    const nativeBroken = await authorize({ ...good, client_id: native.body.client_id, redirect_uri: app, scope: 'admin' })
    expect([nativeBroken.status, nativeBroken.headers.get('location')]).toEqual([400, null])

    const declined = await approve(requestOf(sent.headers.get('location')!), { allow: false })
    const back = new URL(declined.body.redirect)
    expect([back.origin + back.pathname, back.searchParams.get('error'), back.searchParams.get('state')]).toEqual([web, 'access_denied', 'xyz'])
  })

  test('refuses a name that carries the product, unless every address is on this computer', async () => {
    const { register } = server()
    const web = ['https://evil.example/callback']
    const fullWidth = [...PRODUCT_NAME].map((letter) => String.fromCharCode(letter.charCodeAt(0) + 0xfee0)).join('')
    const names = [
      PRODUCT_NAME,
      `${PRODUCT_NAME} CLI on laptop`,
      PRODUCT_NAME.toUpperCase(),
      `the ${PRODUCT_NAME.toLowerCase()} app`,
      [...PRODUCT_NAME].join('-'),
      [...PRODUCT_NAME].join(' '),
      [...PRODUCT_NAME].join('​'),
      fullWidth,
      'ОреnSеnd',
      'ΟpenSΕnd',
      'Öpen Sénd',
      'OpenSeոd',
      '0pen5end',
      'ᴏᴘᴇɴꜱᴇɴᴅ',
      'ОПЕНСЕНД OpenЅend',
    ]
    for (const name of names) {
      const refused = await register(name, web)
      expect({ name, status: refused.status, error: refused.body.error }).toEqual({ name, status: 400, error: 'invalid_client_metadata' })
      expect(refused.body.error_description).toContain('client_name')
    }
    expect((await register(`${PRODUCT_NAME} CLI`, ['http://127.0.0.1:4000/callback', ...web])).status).toBe(400)
    const cli = await register(`${PRODUCT_NAME} CLI on laptop`, ['http://127.0.0.1:4000/callback'])
    expect([cli.status, cli.body.client_name]).toEqual([201, `${PRODUCT_NAME} CLI on laptop`])
    for (const name of ['Claude', 'Яндекс Почта', 'Αθήνα Mail', 'Send Openly', 'Größe 3000']) {
      expect({ name, status: (await register(name, web)).status }).toEqual({ name, status: 201 })
    }
    const turned = await register(`‮${[...PRODUCT_NAME].reverse().join('')}`, web)
    expect([turned.status, turned.body.client_name]).toEqual([201, [...PRODUCT_NAME].reverse().join('')])
  })

  test('shows an app by the whole address it opens, never by a host that address only looks like', async () => {
    const { register, authorize, requestOf, call } = server()
    const { challenge } = await pkce()
    const long = `far-app:/${'a'.repeat(400)}`
    const shown = {
      'cursor://anysphere.cursor-mcp/oauth/callback': 'cursor://anysphere.cursor-mcp',
      'far-app://claude.ai/callback': 'far-app://claude.ai',
      'claude.ai:/callback': 'claude.ai:/callback',
      'microsoft-edge:https://far.example/callback': 'microsoft-edge:https://far.example/callback',
      'far-app:claude.ai is safe': 'far-app:claude.ai%20is%20safe',
      [long]: `${long.slice(0, 120)}...`,
    }
    for (const [address, host] of Object.entries(shown)) {
      const { status, body } = await register('Claude', [address])
      expect({ address, status }).toEqual({ address, status: 201 })
      const sent = await authorize({ response_type: 'code', client_id: body.client_id, redirect_uri: address, code_challenge: challenge, code_challenge_method: 'S256', scope: 'full' })
      const request = requestOf(sent.headers.get('location')!)
      const viewed = await call(`${API_PATHS.DASHBOARD_OAUTH_REQUEST}?request=${encodeURIComponent(request)}`, {}, DEMO)
      expect(await viewed.json()).toMatchObject({ client: 'Claude', redirectHost: host, local: false, app: true, access: 'sending' })
    }
  })

  test('shows a program on the internet by its address and offers it sending only', async () => {
    const { register, authorize, requestOf, call, approve, token, signIn } = server()
    const web = 'https://claude.ai/api/mcp/auth_callback'
    const { body } = await register('Claude', [web])
    const { verifier, challenge } = await pkce()
    const sent = await authorize({ response_type: 'code', client_id: body.client_id, redirect_uri: web, code_challenge: challenge, code_challenge_method: 'S256', scope: 'full' })
    const request = requestOf(sent.headers.get('location')!)
    const viewed = await call(`${API_PATHS.DASHBOARD_OAUTH_REQUEST}?request=${encodeURIComponent(request)}`, {}, DEMO)
    expect(await viewed.json()).toMatchObject({ client: 'Claude', redirectHost: 'claude.ai', local: false, app: false, access: 'sending' })
    const agreed = await approve(request, { access: undefined })
    const code = new URL(agreed.body.redirect).searchParams.get('code')!
    const issued = await token({ grant_type: 'authorization_code', code, code_verifier: verifier, client_id: body.client_id, redirect_uri: web })
    expect(await issued.json()).toMatchObject({ token_type: 'Bearer', scope: 'sending' })

    const local = await signIn('Claude Code', 'full')
    const nearby = await call(`${API_PATHS.DASHBOARD_OAUTH_REQUEST}?request=${encodeURIComponent(local.request)}`, {}, DEMO)
    expect(await nearby.json()).toMatchObject({ local: true, access: 'full' })
  })

  test('trades a code only with its client and address, and only while whoever allowed it may still make keys', async () => {
    const { signIn, approve, token, store } = server()
    const codeOf = (answer: { body: Record<string, any> }) => new URL(answer.body.redirect).searchParams.get('code')!
    const first = await signIn()
    const code = codeOf(await approve(first.request))
    const traded = { grant_type: 'authorization_code', code, code_verifier: first.verifier }
    const partials: Record<string, string>[] = [{ client_id: first.clientId }, { redirect_uri: CALLBACK }, {}]
    for (const partial of partials) {
      const answer = await token({ ...traded, ...partial })
      expect(answer.status).toBe(400)
      expect(await answer.json()).toEqual({ error: 'invalid_request', error_description: expect.stringContaining('client_id and redirect_uri') })
    }
    const elsewhere = await token({ ...traded, client_id: first.clientId, redirect_uri: 'http://localhost:50001/callback' })
    expect(await elsewhere.json()).toMatchObject({ error: 'invalid_grant' })
    expect(await (await token({ ...traded, client_id: first.clientId, redirect_uri: CALLBACK })).json()).toMatchObject({ error: 'invalid_grant' })

    const keys = async () => (await store.list('api_keys', { workspaceId: 'ws_demo', limit: 100, offset: 0 })).total
    const owner = (await store.get('members', 'ws_demo', 'usr_demo'))!
    const second = await signIn()
    const secondCode = codeOf(await approve(second.request))
    await store.put('members', { ...owner, role: 'viewer' })
    const before = await keys()
    const demoted = await token({ grant_type: 'authorization_code', code: secondCode, code_verifier: second.verifier, client_id: second.clientId, redirect_uri: CALLBACK })
    expect(demoted.status).toBe(400)
    expect(await demoted.json()).toMatchObject({ error: 'invalid_grant', error_description: expect.stringContaining('can no longer make API keys') })
    expect(await keys()).toBe(before)

    await store.put('members', owner)
    const third = await signIn()
    const thirdCode = codeOf(await approve(third.request))
    await store.remove('members', 'ws_demo', 'usr_demo')
    const gone = await token({ grant_type: 'authorization_code', code: thirdCode, code_verifier: third.verifier, client_id: third.clientId, redirect_uri: CALLBACK })
    expect(await gone.json()).toMatchObject({ error: 'invalid_grant' })
    expect(await keys()).toBe(before)

    await store.put('members', owner)
    const fourth = await signIn()
    const fourthCode = codeOf(await approve(fourth.request))
    const allowed = await token({ grant_type: 'authorization_code', code: fourthCode, code_verifier: fourth.verifier, client_id: fourth.clientId, redirect_uri: CALLBACK })
    expect(allowed.status).toBe(200)
    expect(await keys()).toBe(before + 1)
  })

  test('a program works only while whoever allowed it may still make keys, and a key made by hand does not ask', async () => {
    const { json, connect, reach, programs, store } = server()
    const owner = (await store.get('members', 'ws_demo', 'usr_demo'))!
    const made = await json(API_PATHS.DASHBOARD_API_KEYS, { name: 'Server', access: 'full' }, DEMO)
    const byHand = ((await made.json()) as Record<string, string>).token!

    for (const role of ['owner', 'admin'] as const) {
      await store.put('members', { ...owner, role })
      const program = await connect()
      expect(await reach(program)).toBe(200)
      expect(await reach(program)).toBe(200)
    }
    expect(await programs()).toBe(2)

    for (const role of ['member', 'viewer'] as const) {
      await store.put('members', owner)
      const program = await connect()
      const held = await programs()
      await store.put('members', { ...owner, role })
      expect(await reach(program)).toBe(401)
      expect(await programs()).toBe(held - 1)
      await store.put('members', owner)
      expect(await reach(program)).toBe(401)
    }

    const program = await connect()
    await store.put('members', { ...owner, id: 'usr_elsewhere', workspaceId: 'ws_elsewhere' })
    await store.remove('members', 'ws_demo', 'usr_demo')
    expect(await reach(program)).toBe(401)
    expect(await reach(byHand)).toBe(200)
  })
})
