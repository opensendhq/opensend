import {
  FAKE_PLATFORM_ALL,
  FAKE_PLATFORM_BATCH,
  FAKE_PLATFORM_BEYOND_CALLER,
  FAKE_PLATFORM_CONTENT_SCOPE,
  FAKE_PLATFORM_MISSING_SCOPE,
  FAKE_PLATFORM_OK,
  FAKE_PLATFORM_ONE,
  FAKE_PLATFORM_OWNER_WORKSPACE,
  FAKE_PLATFORM_PAGE,
  FAKE_PLATFORM_SCOPES,
  FAKE_PLATFORM_SIGN_USES,
} from '#api/constants/fake-platform'
import { DASHBOARD_PLATFORM_OWNER_SCOPES } from '#api/constants/dashboard-platform'
import type {
  FakePlatform,
  FakePlatformCall,
  FakePlatformDomain,
  FakePlatformRefusal,
  FakePlatformState,
} from '#api/types/interfaces/fake-platform'

const answer = (body: unknown, status: number = FAKE_PLATFORM_OK): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

const refusal = ({ status, code, message }: FakePlatformRefusal): Response =>
  answer({ error: { type: 'invalid_request_error', code, message } }, status)

const missing = (): Response =>
  refusal({ status: 404, code: 'not_found', message: 'There is no such thing here.' })

const detailOf = (domain: FakePlatformDomain) => ({
  object: 'domain',
  id: domain.id,
  domain: domain.domain,
  receiving: { verified: domain.canSend, verifiedAt: null, catchAll: false, lastCheckedAt: null, error: null },
  sending: {
    status: domain.canSend ? 'verified' : 'pending',
    canSend: domain.canSend,
    checkedAt: null,
    error: null,
    note: domain.canSend ? '' : 'Publish the records, then check again.',
  },
  addresses: [],
  records: [
    {
      type: 'MX',
      name: `send.${domain.domain}`,
      value: 'feedback.platform.test',
      priority: 10,
      purpose: 'bounces',
      status: domain.canSend ? 'found' : 'missing',
      found: null,
      problem: null,
    },
    {
      type: 'TXT',
      name: domain.domain,
      value: 'v=spf1 include:platform.test ~all',
      priority: null,
      purpose: 'spf',
      status: domain.canSend ? 'found' : 'missing',
      found: null,
      problem: null,
    },
    {
      type: 'SRV',
      name: `_autodiscover._tcp.${domain.domain}`,
      value: '0 0 443 platform.test',
      priority: null,
      purpose: 'autodiscovery',
      status: null,
      found: null,
      problem: null,
    },
  ],
  dmarc: null,
  autodiscoveryRecords: [],
  createdAt: new Date(0).toISOString(),
})

const hex = (bytes: ArrayBuffer): string =>
  [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('')

export const fakePlatform = (
  ownerKey: string,
  now: () => number = Date.now,
  ownerScopes: readonly string[] = DASHBOARD_PLATFORM_OWNER_SCOPES,
): FakePlatform => {
  const state: FakePlatformState = {
    calls: [],
    workspaces: {},
    keys: { [ownerKey]: FAKE_PLATFORM_OWNER_WORKSPACE },
    scopes: { [ownerKey]: [...ownerScopes] },
    hooks: [],
    domains: [],
    routes: [],
    emails: [],
    down: false,
    refuseSend: null,
    refuseWorkspaces: null,
    refuseHooks: null,
    refuseRecipients: [],
    refuseCancel: null,
    cancelled: [],
    moved: {},
    suppressions: [],
  }
  let count = 0
  const next = (prefix: string): string => `${prefix}_${++count}`

  const handled = (call: FakePlatformCall, url: URL): Response => {
    const workspace = state.keys[call.key]
    if (!workspace) {
      return refusal({ status: 401, code: 'invalid_api_key', message: 'That key is not known.' })
    }
    const [, resource, id, child] = url.pathname.split('/')
    const route = [call.method, resource, id ? FAKE_PLATFORM_ONE : FAKE_PLATFORM_ALL, child ?? '']
      .join(' ')
      .trim()
    const needed = FAKE_PLATFORM_SCOPES[`${call.method} ${resource}`]
    const held = state.scopes[call.key]
    if (needed && held && !held.includes(needed)) {
      return refusal({
        status: 403,
        code: FAKE_PLATFORM_MISSING_SCOPE,
        message: `This API key does not have the "${needed}" scope.`,
      })
    }

    if (route === 'POST workspaces all') {
      if (state.refuseWorkspaces) return refusal(state.refuseWorkspaces)
      const key = call.idempotencyKey ?? next('idem')
      const replayed = key in state.workspaces
      state.workspaces[key] ??= next('pw')
      return answer({
        object: 'workspace',
        id: state.workspaces[key],
        name: call.body.name,
        slug: String(call.body.name),
        active: false,
        replayed,
      })
    }
    if (route === 'DELETE workspaces one') {
      for (const key of Object.keys(state.workspaces)) {
        if (state.workspaces[key] === id) delete state.workspaces[key]
      }
      return answer({ object: 'workspace', id, deleted: true })
    }
    if (route === 'POST keys all') {
      const asked = Array.isArray(call.body.scopes) ? call.body.scopes.map(String) : []
      const beyond = asked.find((scope) => held && !held.includes(scope))
      if (beyond) {
        return refusal({
          status: 403,
          code: FAKE_PLATFORM_BEYOND_CALLER,
          message: `A key cannot give out the "${beyond}" scope, because it does not hold it.`,
        })
      }
      const token = `nm_live_${next('tenant')}`
      state.keys[token] = String(call.body.workspaceId ?? workspace)
      state.scopes[token] = asked
      return answer({ object: 'api_key', id: next('key'), token, replayed: false })
    }
    if (route === 'GET webhooks all') {
      return answer({ data: state.hooks.filter((hook) => hook.workspace === workspace), hasMore: false })
    }
    if (route === 'POST webhooks all') {
      if (state.refuseHooks) return refusal(state.refuseHooks)
      const wantsContent = Boolean(call.body.includeContent) || Boolean(call.body.includeRaw)
      if (wantsContent && held && !held.includes(FAKE_PLATFORM_CONTENT_SCOPE)) {
        return refusal({
          status: 403,
          code: FAKE_PLATFORM_MISSING_SCOPE,
          message: `This API key does not have the "${FAKE_PLATFORM_CONTENT_SCOPE}" scope.`,
        })
      }
      const hook = {
        id: next('wh'),
        workspace,
        url: String(call.body.url),
        secret: `whsec_${next('secret')}`,
      }
      state.hooks.push(hook)
      return answer({ object: 'webhook', ...hook, eventTypes: call.body.eventTypes, enabled: true })
    }
    if (route === 'POST webhooks one rotate-secret') {
      const hook = state.hooks.find((held) => held.id === id && held.workspace === workspace)
      if (!hook) return missing()
      hook.secret = `whsec_${next('secret')}`
      return answer({ object: 'webhook', ...hook, enabled: true })
    }
    if (route === 'GET domains all') {
      const q = url.searchParams.get('q') ?? ''
      return answer({
        data: state.domains
          .filter((domain) => domain.workspace === workspace && domain.domain.includes(q))
          .map(detailOf),
        hasMore: false,
      })
    }
    if (route === 'POST domains all') {
      const name = String(call.body.domain)
      if (state.domains.some((domain) => domain.domain === name)) {
        return refusal({ status: 409, code: 'domain_taken', message: 'That domain is taken.' })
      }
      const domain = { id: next('pd'), workspace, domain: name, canSend: false }
      state.domains.push(domain)
      return answer(detailOf(domain))
    }
    const domain = state.domains.find((held) => held.id === id && held.workspace === workspace)
    if (route === 'GET domains one') return domain ? answer(detailOf(domain)) : missing()
    if (route === 'POST domains one verify') return domain ? answer(detailOf(domain)) : missing()
    if (route === 'DELETE domains one') {
      if (!domain) return missing()
      state.domains = state.domains.filter((held) => held !== domain)
      return answer({ object: 'domain', id, deleted: true })
    }
    if (route === 'POST domains one routes') {
      if (!domain) return missing()
      if (state.routes.some((held) => held.domainId === id && held.pattern === call.body.pattern)) {
        return refusal({ status: 409, code: 'route_pattern_taken', message: 'That pattern is taken.' })
      }
      const made = {
        id: next('rt'),
        domainId: domain.id,
        pattern: String(call.body.pattern),
        action: String(call.body.action),
        webhookId: call.body.webhookId ? String(call.body.webhookId) : null,
        enabled: call.body.enabled !== false,
      }
      state.routes.push(made)
      return answer({ object: 'address_route', ...made })
    }
    if (route === 'GET domains one routes') {
      return answer({ data: state.routes.filter((held) => held.domainId === id), hasMore: false })
    }
    if (route === 'POST emails one' && id === FAKE_PLATFORM_BATCH) {
      const letters = (call.body.emails ?? []) as Record<string, unknown>[]
      const data = letters.map((letter, index) => {
        const [to] = letter.to as string[]
        if (state.refuseRecipients.includes(to ?? '')) {
          return {
            index,
            status: 'error',
            error: { type: 'invalid_request_error', code: 'recipient_not_allowed', message: 'Suppressed.' },
          }
        }
        state.emails.push({ ...call, body: letter })
        return { index, status: 'ok', email: { object: 'email', id: next('pe'), status: 'queued' } }
      })
      const sent = data.filter((item) => item.status === 'ok').length
      return answer({ data, sent, failed: data.length - sent })
    }
    if (route === 'GET suppressions all') {
      const q = url.searchParams.get('q') ?? ''
      const reason = url.searchParams.get('reason')
      const limit = Number(url.searchParams.get('limit') ?? FAKE_PLATFORM_PAGE)
      const from = Number(url.searchParams.get('cursor') ?? 0)
      const found = state.suppressions.filter(
        (row) =>
          row.workspace === workspace && row.email.includes(q) && (!reason || row.reason === reason),
      )
      const data = found.slice(from, from + limit).map(({ workspace: _owner, ...row }) => row)
      const more = from + limit < found.length
      return answer({ data, hasMore: more, nextCursor: more ? String(from + limit) : null })
    }
    if (route === 'POST suppressions all') {
      const email = String(call.body.email ?? '')
      const made = {
        object: 'suppression',
        id: next('sup'),
        workspace,
        email,
        reason: 'manual',
        detail: null,
        removable: true,
        createdAt: new Date(now()).toISOString(),
      }
      state.suppressions.unshift(made)
      const { workspace: _owner, ...shown } = made
      return answer(shown)
    }
    if (route === 'DELETE suppressions one') {
      const held = state.suppressions.find((row) => row.id === id && row.workspace === workspace)
      if (!held) return missing()
      if (!held.removable) {
        return refusal({ status: 409, code: 'suppression_not_removable', message: 'A complaint cannot be removed.' })
      }
      state.suppressions = state.suppressions.filter((row) => row !== held)
      return answer({ object: 'suppression', id, email: held.email, deleted: true })
    }
    if (route === 'POST emails one cancel') {
      if (state.refuseCancel) return refusal(state.refuseCancel)
      state.cancelled.push(id ?? '')
      return answer({ object: 'email', id, status: 'cancelled' })
    }
    if (route === 'PATCH emails one') {
      state.moved[id ?? ''] = String(call.body.scheduledAt ?? '')
      return answer({ object: 'email', id, status: 'scheduled', scheduledAt: call.body.scheduledAt })
    }
    if (route === 'POST emails all') {
      if (state.refuseSend) return refusal(state.refuseSend)
      state.emails.push(call)
      return answer({
        object: 'email',
        id: next('pe'),
        status: call.body.scheduledAt ? 'scheduled' : 'queued',
        mode: 'live',
        from: call.body.from,
        subject: call.body.subject ?? null,
        tags: call.body.tags ?? {},
        replayed: false,
        createdAt: new Date(now()).toISOString(),
      })
    }
    return missing()
  }

  const fetcher = (async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    if (state.down) throw new TypeError('fetch failed')
    const request = new Request(input, init)
    const url = new URL(request.url)
    const text = await request.text()
    const call: FakePlatformCall = {
      method: request.method,
      origin: url.origin,
      path: `${url.pathname}${url.search}`,
      key: (request.headers.get('authorization') ?? '').replace('Bearer ', ''),
      idempotencyKey: request.headers.get('idempotency-key'),
      body: text ? (JSON.parse(text) as Record<string, unknown>) : {},
    }
    state.calls.push(call)
    return handled(call, url)
  }) as typeof fetch

  const signed = async (secret: string, payload: string, at: number = Date.now()): Promise<Headers> => {
    const seconds = Math.floor(at / 1000)
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      FAKE_PLATFORM_SIGN_USES,
    )
    const signature = hex(
      await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${seconds}.${payload}`)),
    )
    return new Headers({
      'content-type': 'application/json',
      'x-webhook-signature': `t=${seconds},v1=${signature}`,
    })
  }

  return { state, fetcher, signed }
}
