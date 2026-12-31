import {
  FAKE_PLATFORM_ADDRESS,
  FAKE_PLATFORM_ALL,
  FAKE_PLATFORM_ANALYTICS,
  FAKE_PLATFORM_BATCH,
  FAKE_PLATFORM_BEYOND_CALLER,
  FAKE_PLATFORM_CONTENT_SCOPE,
  FAKE_PLATFORM_FOLDS,
  FAKE_PLATFORM_HEAD_END,
  FAKE_PLATFORM_HEADER_PREFIXES,
  FAKE_PLATFORM_HEADERS_TAKEN,
  FAKE_PLATFORM_LINE_END,
  FAKE_PLATFORM_MISSING_SCOPE,
  FAKE_PLATFORM_OK,
  FAKE_PLATFORM_ONE,
  FAKE_PLATFORM_OWNER_KEY_ID,
  FAKE_PLATFORM_OWNER_WORKSPACE,
  FAKE_PLATFORM_PAGE,
  FAKE_PLATFORM_PENDING,
  FAKE_PLATFORM_QUEUED,
  FAKE_PLATFORM_RAW,
  FAKE_PLATFORM_RECIPIENT_FIELDS,
  FAKE_PLATFORM_SCHEDULED,
  FAKE_PLATFORM_SCOPES,
  FAKE_PLATFORM_SELF,
  FAKE_PLATFORM_SENDING,
  FAKE_PLATFORM_SIGN_USES,
  FAKE_PLATFORM_SOURCE,
  FAKE_PLATFORM_STREAM,
  FAKE_PLATFORM_LIST_SEPARATOR,
  FAKE_PLATFORM_TAG_SEPARATOR,
  FAKE_PLATFORM_THREAD_HEADERS,
  FAKE_PLATFORM_TOP_SENDERS,
} from '#api/constants/fake-platform'
import { DASHBOARD_PLATFORM_OWNER_SCOPES } from '#api/constants/dashboard-platform'
import { BUCKET_GRAIN_VALUES } from '#api/constants/ranges'
import { bucketKeyIn } from '#api/lib/dashboard/statistics-days'
import { valuesOf } from '#api/constants/sets'
import { fakeDnsAnswer, fakeDnsChecked, fakeDnsShown } from '#api/testing/fake-platform-dns'
import type {
  FakePlatform,
  FakePlatformCall,
  FakePlatformCount,
  FakePlatformDomain,
  FakePlatformRecipient,
  FakePlatformRefusal,
  FakePlatformState,
} from '#api/types/interfaces/fake-platform'

const answer = (body: unknown, status: number = FAKE_PLATFORM_OK): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

const refusal = ({ status, code, message }: FakePlatformRefusal): Response =>
  answer({ error: { type: 'invalid_request_error', code, message } }, status)

const missing = (): Response =>
  refusal({ status: 404, code: 'not_found', message: 'There is no such thing here.' })

const rawCallOf = (call: FakePlatformCall): FakePlatformCall => {
  const message = atob(String(call.body.raw ?? ''))
  const head = message.slice(0, message.indexOf(FAKE_PLATFORM_HEAD_END))
  const headers = Object.fromEntries(
    head
      .replace(FAKE_PLATFORM_FOLDS, ' ')
      .split(FAKE_PLATFORM_LINE_END)
      .map((line) => [line.slice(0, line.indexOf(':')), line.slice(line.indexOf(':') + 1).trim()]),
  )
  return {
    ...call,
    body: { ...call.body, from: headers.From, subject: headers.Subject, headers, message },
  }
}

const beyondCaller = (scope: string): Response =>
  refusal({
    status: 403,
    code: FAKE_PLATFORM_BEYOND_CALLER,
    message: `A key cannot give out the "${scope}" scope, because it does not hold it.`,
  })

const addressOf = (value: unknown): string => {
  const text = String(value ?? '')
  return (FAKE_PLATFORM_ADDRESS.exec(text)?.[1] ?? text).trim().toLowerCase()
}

const recipientsOf = (letter: Record<string, unknown>): string[] =>
  FAKE_PLATFORM_RECIPIENT_FIELDS.flatMap((field) => {
    const value = letter[field]
    return (Array.isArray(value) ? value : value ? [value] : []).map(addressOf)
  })

const tagged = (tags: unknown, filter: string): boolean => {
  const held = typeof tags === 'object' && tags !== null ? (tags as Record<string, unknown>) : {}
  const at = filter.indexOf(FAKE_PLATFORM_TAG_SEPARATOR)
  if (at < 0) return filter in held
  const name = filter.slice(0, at)
  return name in held && String(held[name]) === filter.slice(at + 1)
}

const counted = (labels: string[]): FakePlatformCount[] => {
  const counts = new Map<string, number>()
  for (const label of labels) counts.set(label, (counts.get(label) ?? 0) + 1)
  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((left, right) => right.count - left.count)
}

const statusCount = (rows: FakePlatformRecipient[], status: string): number =>
  rows.filter((row) => row.status === status).length

const detailOf = (domain: FakePlatformDomain) => ({
  object: 'domain',
  id: domain.id,
  domain: domain.domain,
  receiving: { verified: domain.canSend, verifiedAt: null, catchAll: false, lastCheckedAt: null, error: null },
  sending: {
    status: domain.unchecked ? 'unknown' : domain.canSend ? 'verified' : 'pending',
    canSend: domain.unchecked || domain.canSend,
    checkedAt: null,
    error: null,
    note: domain.unchecked
      ? 'The signing state has not been checked yet. Sends are allowed until a check says otherwise.'
      : domain.canSend
        ? ''
        : 'Publish the records, then check again.',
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
    {
      type: 'MX',
      name: domain.domain,
      value: 'inbound.platform.test',
      priority: 10,
      purpose: 'receiving',
      status: domain.canSend ? 'found' : 'missing',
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
    analyticsWithoutZones: false,
    dnsConnections: [],
    dnsHolds: {},
    dnsLeft: {},
    dnsConfigured: true,
    dnsStarts: 0,
    dnsStarted: [],
    dnsClaims: [],
    dnsReturnOrigins: [],
    calls: [],
    profiles: {},
    workspaces: {},
    profilesMissing: false,
    keys: { [ownerKey]: FAKE_PLATFORM_OWNER_WORKSPACE },
    keyIds: {},
    scopes: { [ownerKey]: [...ownerScopes] },
    hooks: [],
    domains: [],
    routes: [],
    emails: [],
    down: false,
    refuseSend: null,
    joinsThreads: false,
    rawMissing: false,
    keyed: {},
    refuseProfiles: null,
    uncheckedDomains: false,
    refuseHooks: null,
    refuseRecipients: [],
    blockedRecipients: [],
    refuseCancel: null,
    refuseAnalytics: null,
    outcomes: {},
    cancelled: [],
    moved: {},
    suppressions: [],
  }
  let count = 0
  const next = (prefix: string): string => `${prefix}_${++count}`

  const goesNowhere = ({ to, cc, bcc }: Record<string, unknown>): boolean =>
    [to, cc, bcc]
      .flat()
      .filter(Boolean)
      .every((address) => state.blockedRecipients.includes(String(address)))

  const analyticsOf = (workspace: string, query: URLSearchParams) => {
    const since = Date.parse(query.get('since') ?? '')
    const until = Date.parse(query.get('until') ?? '')
    const grain =
      valuesOf(BUCKET_GRAIN_VALUES).find((value) => value === query.get('grain')) ??
      BUCKET_GRAIN_VALUES.DAY
    const sender = query.get('address')?.toLowerCase()
    const recipient = query.get('recipient')?.toLowerCase()
    const tag = query.get('tag')
    const zoneless = state.analyticsWithoutZones
    const tags = zoneless
      ? []
      : (query.get('tags') ?? '')
          .split(FAKE_PLATFORM_LIST_SEPARATOR)
          .map((one) => one.trim())
          .filter(Boolean)
    const zone = zoneless ? null : query.get('timeZone')
    const bucketOf = (at: number): string => bucketKeyIn(at, grain, zone)
    const sends = state.emails.filter(
      (email) =>
        state.keys[email.key] === workspace &&
        email.at >= since &&
        email.at < until &&
        (!sender || addressOf(email.body.from) === sender) &&
        (!tag || tagged(email.body.tags, tag)) &&
        tags.every((one) => tagged(email.body.tags, one)) &&
        (!recipient || recipientsOf(email.body).includes(recipient)),
    )
    const rows = sends.flatMap((email) =>
      recipientsOf(email.body)
        .filter((address) => !recipient || address === recipient)
        .map((address) => ({
          key: bucketOf(email.at),
          status: state.outcomes[address] ?? FAKE_PLATFORM_PENDING,
        })),
    )
    const keys = [...new Set(sends.map((email) => bucketOf(email.at)))].sort()
    return {
      object: FAKE_PLATFORM_ANALYTICS,
      since: new Date(since).toISOString(),
      until: new Date(until).toISOString(),
      grain,
      offsetMinutes: Number(query.get('offsetMinutes') ?? 0),
      ...(zoneless ? {} : { timeZone: zone }),
      totals: {
        sends: sends.length,
        testSends: 0,
        recipients: rows.length,
        delivered: statusCount(rows, 'delivered'),
        failed: statusCount(rows, 'failed'),
        bounced: statusCount(rows, 'bounced'),
        complained: statusCount(rows, 'complained'),
        uncertain: statusCount(rows, 'uncertain'),
        pending: statusCount(rows, FAKE_PLATFORM_PENDING),
      },
      days: keys.map((key) => {
        const inside = rows.filter((row) => row.key === key)
        return {
          day: key,
          sent: sends.filter((email) => bucketOf(email.at) === key).length,
          delivered: statusCount(inside, 'delivered'),
          failed: statusCount(inside, 'failed'),
          bounced: statusCount(inside, 'bounced'),
          complained: statusCount(inside, 'complained'),
        }
      }),
      statuses: counted(
        sends.map((email) => (email.body.scheduledAt ? FAKE_PLATFORM_SCHEDULED : FAKE_PLATFORM_QUEUED)),
      ),
      sources: counted(sends.map(() => FAKE_PLATFORM_SOURCE)),
      streams: counted(sends.map((email) => String(email.body.stream ?? FAKE_PLATFORM_STREAM))),
      senders: counted(sends.map((email) => addressOf(email.body.from))).slice(
        0,
        FAKE_PLATFORM_TOP_SENDERS,
      ),
      suppressed: sender
        ? []
        : counted(
            state.suppressions.filter((row) => row.workspace === workspace).map((row) => row.reason),
          ),
    }
  }

  const headerTaken = (name: string): boolean =>
    FAKE_PLATFORM_HEADERS_TAKEN.includes(name) ||
    FAKE_PLATFORM_HEADER_PREFIXES.some((prefix) => name.startsWith(prefix)) ||
    (state.joinsThreads && FAKE_PLATFORM_THREAD_HEADERS.includes(name))

  const reservedHeaderOf = (letter: Record<string, unknown>): FakePlatformRefusal | null =>
    Object.keys(letter.headers ?? {}).every((name) => headerTaken(name.toLowerCase()))
      ? null
      : {
          status: 422,
          code: 'reserved_header',
          message: 'This header is set by the platform and cannot be overridden',
        }

  const handled = (call: FakePlatformCall, url: URL): Response => {
    const workspace = state.keys[call.key]
    if (!workspace) {
      return refusal({ status: 401, code: 'invalid_api_key', message: 'That key is not known.' })
    }
    const [, resource, id, child, leaf] = url.pathname.split('/')
    const route = [
      call.method,
      resource,
      id ? FAKE_PLATFORM_ONE : FAKE_PLATFORM_ALL,
      child ?? '',
      leaf ?? '',
    ]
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
    const dns = fakeDnsAnswer({ state, call, workspace, route, id, now, next, detailOf })
    if (dns) return dns

    if (route === 'POST profiles all') {
      if (state.profilesMissing) {
        return refusal({ status: 404, code: 'not_found', message: 'There is nothing at this address.' })
      }
      if (state.refuseProfiles) return refusal(state.refuseProfiles)
      const key = call.idempotencyKey ?? next('idem')
      const replayed = key in state.profiles
      state.profiles[key] ??= next('prf')
      return answer({
        object: 'profile',
        id: state.profiles[key],
        name: call.body.name,
        externalId: call.body.externalId ?? null,
        paused: false,
        replayed,
      })
    }
    if (route === 'DELETE profiles one') {
      const held = Object.keys(state.profiles).find((key) => state.profiles[key] === id)
      if (!held) return refusal({ status: 404, code: 'not_found', message: 'No such profile.' })
      delete state.profiles[held]
      return answer({ object: 'profile', id, deleted: true })
    }
    if (route === 'POST workspaces all') {
      const key = call.idempotencyKey ?? next('idem')
      const replayed = key in state.workspaces
      state.workspaces[key] ??= next('pw')
      return answer({ object: 'workspace', id: state.workspaces[key], name: call.body.name, replayed })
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
      if (beyond) return beyondCaller(beyond)
      const token = `nm_live_${next('tenant')}`
      const keyId = next('key')
      state.keys[token] = String(call.body.workspaceId ?? workspace)
      state.keyIds[keyId] = token
      state.scopes[token] = asked
      return answer({ object: 'api_key', id: keyId, token, replayed: false })
    }
    if (route === 'GET keys one' && id === FAKE_PLATFORM_SELF) {
      const keyId =
        Object.keys(state.keyIds).find((known) => state.keyIds[known] === call.key) ??
        FAKE_PLATFORM_OWNER_KEY_ID
      return answer({
        object: 'api_key',
        kind: 'api_key',
        id: keyId,
        mode: 'live',
        scopes: held ?? [],
        roleId: null,
        grantedScopes: held ?? [],
        workspaceId: workspace,
        addressAllowlist: null,
        domainAllowlist: null,
      })
    }
    if (route === 'PATCH keys one') {
      const token = state.keyIds[id ?? '']
      const target = url.searchParams.get('workspaceId') ?? workspace
      if (!token || state.keys[token] !== target) return missing()
      const asked = Array.isArray(call.body.scopes)
        ? call.body.scopes.map(String)
        : (state.scopes[token] ?? [])
      const beyond = asked.find((scope) => held && !held.includes(scope))
      if (beyond) return beyondCaller(beyond)
      state.scopes[token] = asked
      return answer({ object: 'api_key', id, name: target, scopes: asked })
    }
    if (route === 'GET analytics one' && id === FAKE_PLATFORM_SENDING) {
      if (state.refuseAnalytics) return refusal(state.refuseAnalytics)
      return answer(analyticsOf(workspace, url.searchParams))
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
        eventTypes: Array.isArray(call.body.eventTypes) ? call.body.eventTypes.map(String) : [],
      }
      state.hooks.push(hook)
      return answer({ object: 'webhook', ...hook, enabled: true })
    }
    if (route === 'DELETE webhooks one') {
      if (state.refuseHooks) return refusal(state.refuseHooks)
      const kept = state.hooks.filter((held) => held.id !== id || held.workspace !== workspace)
      if (kept.length === state.hooks.length) return missing()
      state.hooks = kept
      return answer({ object: 'webhook', id, deleted: true })
    }
    if (route === 'PATCH webhooks one') {
      if (state.refuseHooks) return refusal(state.refuseHooks)
      const hook = state.hooks.find((held) => held.id === id && held.workspace === workspace)
      if (!hook) return missing()
      if (Array.isArray(call.body.eventTypes)) hook.eventTypes = call.body.eventTypes.map(String)
      return answer({ object: 'webhook', ...hook, enabled: true })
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
          .map((domain) => fakeDnsShown(state, domain, detailOf(domain))),
        hasMore: false,
      })
    }
    if (route === 'POST domains all') {
      const name = String(call.body.domain)
      if (state.domains.some((domain) => domain.domain === name)) {
        return refusal({ status: 409, code: 'domain_taken', message: 'That domain is taken.' })
      }
      const domain = {
        id: next('pd'),
        workspace,
        domain: name,
        canSend: false,
        unchecked: state.uncheckedDomains,
      }
      state.domains.push(domain)
      return answer(detailOf(domain))
    }
    const domain = state.domains.find((held) => held.id === id && held.workspace === workspace)
    if (route === 'GET domains one') {
      return domain ? answer(fakeDnsShown(state, domain, detailOf(domain))) : missing()
    }
    if (route === 'POST domains one verify') {
      if (!domain) return missing()
      fakeDnsChecked(state, domain, detailOf(domain))
      return answer(fakeDnsShown(state, domain, detailOf(domain)))
    }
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
        const reserved = reservedHeaderOf(letter)
        if (reserved) {
          return {
            index,
            status: 'error',
            error: { type: 'validation_error', code: reserved.code, message: reserved.message },
          }
        }
        if (state.refuseRecipients.includes(to ?? '')) {
          return {
            index,
            status: 'error',
            error: { type: 'invalid_request_error', code: 'recipient_not_allowed', message: 'Suppressed.' },
          }
        }
        const status = goesNowhere(letter) ? 'failed' : 'queued'
        if (status !== 'failed') state.emails.push({ ...call, body: letter })
        return { index, status: 'ok', email: { object: 'email', id: next('pe'), status } }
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
    if (route === 'GET suppressions one') {
      const held = state.suppressions.find((row) => row.id === id && row.workspace === workspace)
      if (!held) return missing()
      const { workspace: _owner, ...shown } = held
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
    const raw = route === 'POST emails one' && id === FAKE_PLATFORM_RAW
    if (raw && state.rawMissing) return missing()
    if (route === 'POST emails all' || raw) {
      if (state.refuseSend) return refusal(state.refuseSend)
      const reserved = raw ? null : reservedHeaderOf(call.body)
      if (reserved) return refusal(reserved)
      const [reader] = Array.isArray(call.body.to) ? call.body.to.map(String) : []
      if (reader && state.refuseRecipients.includes(reader)) {
        return refusal({ status: 403, code: 'recipient_not_allowed', message: 'Suppressed.' })
      }
      const claim = call.idempotencyKey ? [call.key, call.idempotencyKey].join(' ') : ''
      const asked = JSON.stringify(call.body)
      const earlier = claim ? state.keyed[claim] : undefined
      if (earlier && earlier.body !== asked) {
        return refusal({
          status: 422,
          code: 'idempotency_key_reuse',
          message: 'That Idempotency-Key has already been used for a different message.',
        })
      }
      if (earlier) return answer({ ...JSON.parse(earlier.answer), replayed: true })
      const blocked = !call.body.scheduledAt && goesNowhere(call.body)
      if (!blocked) state.emails.push(raw ? rawCallOf(call) : call)
      const made = {
        object: 'email',
        id: next('pe'),
        status: blocked ? 'failed' : call.body.scheduledAt ? 'scheduled' : 'queued',
        mode: 'live',
        from: call.body.from,
        subject: call.body.subject ?? null,
        tags: call.body.tags ?? {},
        replayed: false,
        createdAt: new Date(now()).toISOString(),
      }
      if (claim) state.keyed[claim] = { body: asked, answer: JSON.stringify(made) }
      return answer(made)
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
      at: now(),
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
