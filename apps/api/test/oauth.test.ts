import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { APP_PATHS } from '#api/constants/app-paths'
import { PRODUCT_KEY_PREFIX } from '#api/constants/product-config'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import type { DashboardEnv, DashboardPorts } from '#api/types/interfaces/dashboard'

const ORIGIN = 'https://api.opensend.test'
const APP = 'https://app.opensend.test'
const SECRET = 'a-test-secret-that-is-long-enough-for-signing'
const SIGNED_OUT: DashboardEnv = { COOKIE_DOMAIN: 'localhost' }
const DEMO: DashboardEnv = { DASHBOARD_DEMO: 'on', COOKIE_DOMAIN: 'localhost', APP_URL: APP }
const REDIRECT = 'http://localhost:33418/callback'

const encoded = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

const pkce = async () => {
  const verifier = encoded(crypto.getRandomValues(new Uint8Array(32)))
  const challenge = encoded(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))),
  )
  return { verifier, challenge }
}

const server = (signing: string = SECRET) => {
  const store = memoryDashboardStore(demoSeed(Date.now()))
  const clock = { now: Date.now() }
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    sign: (value) => signedWith(signing, value),
    apiUrl: ORIGIN,
    appUrl: APP,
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
  return { store, clock, call, json, register, authorize, requestOf, token, signIn, approve }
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

    const replay = await token({ grant_type: 'authorization_code', code, code_verifier: verifier, client_id: clientId })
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
    const wrong = await token({ grant_type: 'authorization_code', code, code_verifier: 'x'.repeat(43), client_id: first.clientId })
    expect(await wrong.json()).toMatchObject({ error: 'invalid_grant' })
    const burnt = await token({ grant_type: 'authorization_code', code, code_verifier: first.verifier, client_id: first.clientId })
    expect(await burnt.json()).toMatchObject({ error: 'invalid_grant' })

    const second = await signIn()
    const other = await signIn('Another app')
    const secondCode = new URL((await approve(second.request)).body.redirect).searchParams.get('code')!
    const stolen = await token({ grant_type: 'authorization_code', code: secondCode, code_verifier: second.verifier, client_id: other.clientId })
    expect(await stolen.json()).toMatchObject({ error: 'invalid_grant' })

    const late = await signIn()
    const lateCode = new URL((await approve(late.request)).body.redirect).searchParams.get('code')!
    clock.now += 6 * 60_000
    const expired = await token({ grant_type: 'authorization_code', code: lateCode, code_verifier: late.verifier, client_id: late.clientId })
    expect(await expired.json()).toMatchObject({ error: 'invalid_grant' })
    clock.now += 6 * 60_000
    expect((await approve(late.request)).status).toBe(400)
    expect((await call(`${API_PATHS.DASHBOARD_OAUTH_REQUEST}?request=${encodeURIComponent(late.request)}`, {}, DEMO)).status).toBe(400)
    expect(await (await token({ grant_type: 'client_credentials' })).json()).toMatchObject({ error: 'unsupported_grant_type' })
  })
})
