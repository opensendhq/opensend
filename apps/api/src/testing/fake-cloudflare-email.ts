import { CLOUDFLARE_EMAIL_PERMISSIONS } from '#api/constants/cloudflare-names'
import {
  FAKE_CLOUDFLARE_ACCOUNT,
  FAKE_CLOUDFLARE_ACCOUNT_NAME,
  FAKE_CLOUDFLARE_ANYONE,
  FAKE_CLOUDFLARE_CATCH_ALL,
  FAKE_CLOUDFLARE_EVENT_NAME,
  FAKE_CLOUDFLARE_EVENT_STEM,
  FAKE_CLOUDFLARE_FILE_FIELDS,
  FAKE_CLOUDFLARE_HEADER_LINE,
  FAKE_CLOUDFLARE_HEADER_MAX,
  FAKE_CLOUDFLARE_HEADER_SHAPES,
  FAKE_CLOUDFLARE_HEADERS_BYTES,
  FAKE_CLOUDFLARE_HEADERS_MAX,
  FAKE_CLOUDFLARE_HEALTHY,
  FAKE_CLOUDFLARE_ID_PAD,
  FAKE_CLOUDFLARE_LINE_BREAK,
  FAKE_CLOUDFLARE_LINK_HEADER,
  FAKE_CLOUDFLARE_LIST_PAGE,
  FAKE_CLOUDFLARE_LIST_PAGE_MAX,
  FAKE_CLOUDFLARE_LISTED_HEADER,
  FAKE_CLOUDFLARE_LISTED_MAX,
  FAKE_CLOUDFLARE_LISTS_MAX,
  FAKE_CLOUDFLARE_LISTS_OFTEN,
  FAKE_CLOUDFLARE_LISTS_WINDOW_MS,
  FAKE_CLOUDFLARE_MISSING,
  FAKE_CLOUDFLARE_MODULE_START,
  FAKE_CLOUDFLARE_NEEDS,
  FAKE_CLOUDFLARE_OK,
  FAKE_CLOUDFLARE_OWN_HEADER,
  FAKE_CLOUDFLARE_PAGE,
  FAKE_CLOUDFLARE_PATH_START,
  FAKE_CLOUDFLARE_POST_HEADER,
  FAKE_CLOUDFLARE_PRINTABLE,
  FAKE_CLOUDFLARE_READY,
  FAKE_CLOUDFLARE_RECIPIENT_FIELDS,
  FAKE_CLOUDFLARE_RECIPIENTS_MAX,
  FAKE_CLOUDFLARE_RELAY_PRELUDE,
  FAKE_CLOUDFLARE_REQUESTS_CODE,
  FAKE_CLOUDFLARE_REQUESTS_MAX,
  FAKE_CLOUDFLARE_REQUESTS_WINDOW_MS,
  FAKE_CLOUDFLARE_SAFE_LINK,
  FAKE_CLOUDFLARE_SEND,
  FAKE_CLOUDFLARE_SEND_FIELDS,
  FAKE_CLOUDFLARE_SUBADDRESS,
  FAKE_CLOUDFLARE_SUBDOMAIN_ANSWERS,
  FAKE_CLOUDFLARE_TOKEN_MIN,
  FAKE_CLOUDFLARE_UNSET,
  FAKE_CLOUDFLARE_WORDS,
  FAKE_CLOUDFLARE_ZONES,
  FAKE_CLOUDFLARE_ZONES_PAGE,
  FAKE_CLOUDFLARE_ZONES_PAGE_MAX,
  FAKE_CLOUDFLARE_ZONES_PAGE_MIN,
} from '#api/constants/fake-cloudflare-email'
import { SECOND_MS } from '#api/constants/generals'
import type {
  FakeCloudflareCall,
  FakeCloudflareDns,
  FakeCloudflareEmail,
  FakeCloudflareModule,
  FakeCloudflareQueue,
  FakeCloudflareRecord,
  FakeCloudflareRefusal,
  FakeCloudflareRouting,
  FakeCloudflareRule,
  FakeCloudflareRuleBody,
  FakeCloudflareSender,
  FakeCloudflareState,
  FakeCloudflareSubscription,
  FakeCloudflareSuppression,
  FakeCloudflareWorker,
  FakeCloudflareZone,
} from '#api/types/interfaces/fake-cloudflare-email'
import type { FakeCloudflareReach } from '#api/types/types/fake-cloudflare-email'

const answer = (result: unknown, info?: Record<string, unknown>): Response =>
  new Response(
    JSON.stringify({
      success: true,
      errors: [],
      messages: [],
      result,
      ...(info ? { result_info: info } : {}),
    }),
    { status: FAKE_CLOUDFLARE_OK, headers: { 'content-type': 'application/json' } },
  )

const refusal = ({ status, code, message, retryAfter }: FakeCloudflareRefusal): Response =>
  new Response(
    JSON.stringify({ success: false, errors: [{ code, message }], messages: [], result: null }),
    {
      status,
      headers: {
        'content-type': 'application/json',
        ...(retryAfter === undefined ? {} : { 'retry-after': String(retryAfter) }),
      },
    },
  )

const missing = (code: number = FAKE_CLOUDFLARE_MISSING): Response =>
  refusal({ status: 404, code, message: 'Not found' })

const invalid = (message: string): Response => refusal({ status: 400, code: 10001, message })

const textOf = (given: unknown): string => (typeof given === 'string' ? given : '')

const recordOf = (given: unknown): Record<string, unknown> =>
  typeof given === 'object' && given !== null && !Array.isArray(given)
    ? (given as Record<string, unknown>)
    : {}

const domainOf = (address: string): string => address.split('@').pop()?.toLowerCase() ?? ''

const addressOf = (given: unknown): string =>
  (typeof given === 'string' ? given : textOf(recordOf(given).address)).toLowerCase()

const addressesOf = (given: unknown): string[] => {
  if (given === undefined) return []
  return (Array.isArray(given) ? given : [given]).map(addressOf)
}

const momentOf = (at: number | null): string | null =>
  at === null ? null : new Date(at).toISOString()

export const fakeCloudflareEmail = (
  token: string,
  now: () => number = Date.now,
): FakeCloudflareEmail => {
  const state: FakeCloudflareState = {
    calls: [],
    asked: [],
    shutUntil: 0,
    token,
    lacking: [],
    barredFrom: '',
    down: false,
    silent: [],
    zones: [],
    senders: [],
    dns: {},
    routings: [],
    foreignMx: [],
    subdomains: FAKE_CLOUDFLARE_SUBDOMAIN_ANSWERS.TOLD,
    zoneTold: false,
    rules: [],
    catchAlls: {},
    spreading: 0,
    queues: [],
    workers: [],
    subscriptions: [],
    suppressions: [],
    lists: [],
    listsOften: FAKE_CLOUDFLARE_LISTS_OFTEN,
    balking: [],
    mode: FAKE_CLOUDFLARE_ANYONE,
    standing: FAKE_CLOUDFLARE_HEALTHY,
    verified: [],
    local: [],
    dead: [],
    sends: [],
    faults: [],
    quietDrops: false,
  }
  let serial = 0
  let reached: FakeCloudflareReach | null = null

  const next = (prefix: string): string => {
    serial += 1
    return `${prefix}${String(serial).padStart(FAKE_CLOUDFLARE_ID_PAD, '0')}`
  }

  const zoneShown = ({ id, name, status, accountId, accountName }: FakeCloudflareZone) => ({
    id,
    name,
    status,
    paused: false,
    type: 'full',
    account: { id: accountId, name: accountName },
  })

  const senderShown = ({ tag, name, enabled, drops }: FakeCloudflareSender) => ({
    tag,
    name,
    enabled,
    return_path_domain: `cf-bounce.${name}`,
    dkim_selector: 'cf-bounce',
    drop_suppressed_recipients: drops,
    preview_enabled: true,
  })

  const sendingRecords = (name: string): FakeCloudflareRecord[] => [
    { type: 'MX', name: `cf-bounce.${name}`, content: 'route1.mx.cloudflare.net', priority: 12, ttl: 1 },
    { type: 'MX', name: `cf-bounce.${name}`, content: 'route2.mx.cloudflare.net', priority: 34, ttl: 1 },
    { type: 'TXT', name: `cf-bounce.${name}`, content: '"v=spf1 include:_spf.mx.cloudflare.net ~all"', ttl: 1 },
    { type: 'TXT', name: `cf-bounce._domainkey.${name}`, content: '"v=DKIM1; h=sha256; k=rsa; p=MIIB" "IjAN"', ttl: 1 },
    { type: 'TXT', name: `_dmarc.${name}`, content: '"v=DMARC1; p=reject;"', ttl: 1 },
  ]

  const routingRecords = (name: string): FakeCloudflareRecord[] => [
    { type: 'MX', name, content: 'route1.mx.cloudflare.net', priority: 12, ttl: 1 },
    { type: 'MX', name, content: 'route2.mx.cloudflare.net', priority: 34, ttl: 1 },
    { type: 'MX', name, content: 'route3.mx.cloudflare.net', priority: 56, ttl: 1 },
    { type: 'TXT', name, content: '"v=spf1 include:_spf.mx.cloudflare.net ~all"', ttl: 1 },
  ]

  const zoneRecords = (name: string): FakeCloudflareRecord[] => [
    ...routingRecords(name),
    { type: 'TXT', name: `cf2024-1._domainkey.${name}`, content: '"v=DKIM1; h=sha256; k=rsa; p=MIIB" "IjCF"', ttl: 1 },
  ]

  const dnsShown = (name: string) => {
    const { status, errors }: FakeCloudflareDns = state.dns[name] ?? {
      status: FAKE_CLOUDFLARE_READY,
      errors: [],
    }
    return { status, errors, records: sendingRecords(name) }
  }

  const routingOf = (zoneId: string): FakeCloudflareRouting => {
    const held = state.routings.find((routing) => routing.zoneId === zoneId)
    if (held) return held
    const made: FakeCloudflareRouting = {
      zoneId,
      enabled: false,
      status: FAKE_CLOUDFLARE_UNSET,
      subaddress: false,
      names: [],
    }
    state.routings.push(made)
    return made
  }

  const routingShown = (zone: FakeCloudflareZone) => {
    const { enabled, status, subaddress } = routingOf(zone.id)
    return { id: zone.id, name: zone.name, enabled, status, support_subaddress: subaddress }
  }

  const sendersHandled = (
    call: FakeCloudflareCall,
    zone: FakeCloudflareZone,
    [tag = '', leaf = '', status = '']: string[],
  ): Response => {
    if (!tag) {
      if (call.method === 'GET') {
        const page = Number(call.query.page ?? 1)
        const held = state.senders.filter((sender) => sender.zoneId === zone.id)
        const from = (page - 1) * FAKE_CLOUDFLARE_PAGE
        return answer(held.slice(from, from + FAKE_CLOUDFLARE_PAGE).map(senderShown), {
          page,
          per_page: FAKE_CLOUDFLARE_PAGE,
          total_count: held.length,
        })
      }
      const name = textOf(call.body.name).toLowerCase()
      if (name !== zone.name && !name.endsWith(`.${zone.name}`)) {
        return refusal({ status: 400, code: 2021, message: 'Domain is not in this zone' })
      }
      const held = state.senders.find((sender) => sender.name === name)
      const sender = held ?? { tag: next('tag'), zoneId: zone.id, name, enabled: true, drops: false }
      sender.enabled = true
      if (!held) state.senders.push(sender)
      return answer(senderShown(sender))
    }
    const sender = state.senders.find((each) => each.tag === tag && each.zoneId === zone.id)
    if (!sender) return missing(2024)
    if (leaf === 'dns') {
      if (status === 'status') return answer(dnsShown(sender.name))
      const held = state.dns[sender.name]
      if (held?.repairs) delete state.dns[sender.name]
      return answer(dnsShown(sender.name))
    }
    if (call.method === 'DELETE') {
      state.senders = state.senders.filter((each) => each !== sender)
      return answer({ tag })
    }
    if (call.method === 'PATCH') {
      const { drop_suppressed_recipients: drops, enabled } = call.body
      if (typeof drops === 'boolean') sender.drops = drops
      if (typeof enabled === 'boolean') sender.enabled = enabled
    }
    return answer(senderShown(sender))
  }

  const ruleOf = (body: Record<string, unknown>): FakeCloudflareRuleBody => ({
    name: textOf(body.name),
    enabled: body.enabled !== false,
    matchers: (body.matchers ?? []) as FakeCloudflareRuleBody['matchers'],
    actions: (body.actions ?? []) as FakeCloudflareRuleBody['actions'],
  })

  const workerNamed = (accountId: string, name: string): FakeCloudflareWorker | undefined =>
    state.workers.find((worker) => worker.accountId === accountId && worker.name === name)

  const unknownWorker = (
    { accountId }: FakeCloudflareZone,
    { actions }: FakeCloudflareRuleBody,
  ): Response | null => {
    const named = actions.flatMap(({ type, value }) => (type === 'worker' ? (value ?? []) : []))
    if (named.length === 0) return null
    if (state.spreading > 0) state.spreading -= 1
    else if (named.every((name) => workerNamed(accountId, name))) return null
    return refusal({ status: 400, code: 2016, message: 'Worker does not exist' })
  }

  const rulesHandled = (
    call: FakeCloudflareCall,
    zone: FakeCloudflareZone,
    ruleId: string,
  ): Response => {
    if (ruleId === FAKE_CLOUDFLARE_CATCH_ALL) {
      if (call.method === 'PUT') {
        const rule = ruleOf(call.body)
        const refused = unknownWorker(zone, rule)
        if (refused) return refused
        state.catchAlls[zone.id] = rule
      }
      return answer({
        id: 'catch-all',
        ...(state.catchAlls[zone.id] ?? {
          name: '',
          enabled: false,
          matchers: [{ type: 'all' }],
          actions: [{ type: 'drop' }],
        }),
      })
    }
    const held = state.rules.filter((rule) => rule.zoneId === zone.id)
    if (!ruleId) {
      if (call.method === 'GET') {
        const page = Number(call.query.page ?? 1)
        const size = Number(call.query.per_page ?? FAKE_CLOUDFLARE_PAGE)
        const from = (page - 1) * size
        return answer(held.slice(from, from + size), {
          page,
          per_page: size,
          total_count: held.length,
        })
      }
      const rule = ruleOf(call.body)
      const refused = unknownWorker(zone, rule)
      if (refused) return refused
      const [matcher] = rule.matchers
      const taken = held.some((each) => each.matchers[0]?.value === matcher?.value)
      if (rule.matchers.length !== 1 || taken) {
        return refusal({ status: 409, code: 2014, message: 'Duplicated Zone rule' })
      }
      const made: FakeCloudflareRule = { id: next('rule'), zoneId: zone.id, ...rule }
      state.rules.push(made)
      return answer(made)
    }
    const rule = held.find((each) => each.id === ruleId)
    if (!rule) return missing(2026)
    if (call.method === 'DELETE') state.rules = state.rules.filter((each) => each !== rule)
    return answer(rule)
  }

  const routingHandled = (
    call: FakeCloudflareCall,
    zone: FakeCloudflareZone,
    [leaf = '', ruleId = '']: string[],
  ): Response => {
    const routing = routingOf(zone.id)
    if (leaf === 'rules') return rulesHandled(call, zone, ruleId)
    if (leaf === 'dns') {
      const asked = (
        call.query.subdomain ?? (state.zoneTold ? zone.name : '')
      ).toLowerCase()
      const { REFUSED, TOLD } = FAKE_CLOUDFLARE_SUBDOMAIN_ANSWERS
      if (call.method === 'GET') {
        if (!asked || (asked !== zone.name && state.subdomains !== TOLD && state.subdomains !== REFUSED)) {
          return answer(zoneRecords(zone.name))
        }
        if (state.subdomains === REFUSED) return invalid('subdomain is deprecated')
        const record = asked === zone.name ? zoneRecords(asked) : routingRecords(asked)
        const errors = routing.names.includes(asked)
          ? []
          : record.map((each) => ({ code: `${each.type.toLowerCase()}.missing`, missing: each }))
        return answer({ errors, record })
      }
      const name = textOf(call.body.name).toLowerCase() || zone.name
      if (state.foreignMx.includes(name)) {
        return refusal({
          status: 409,
          code: 2008,
          message: 'Non-Cloudflare MX records exist for this name',
        })
      }
      if (name === zone.name) routing.enabled = true
      if (name === zone.name) routing.status = FAKE_CLOUDFLARE_READY
      if (!routing.names.includes(name)) routing.names.push(name)
      return answer(routingShown(zone))
    }
    if (call.method === 'PATCH' && typeof call.body.support_subaddress === 'boolean') {
      routing.subaddress = call.body.support_subaddress
    }
    return answer(routingShown(zone))
  }

  const queueShown = ({ id, name, consumers }: FakeCloudflareQueue) => ({
    queue_id: id,
    queue_name: name,
    consumers: consumers.map(({ id: consumerId, script, settings }) => ({
      consumer_id: consumerId,
      type: 'worker',
      script,
      settings,
    })),
    consumers_total_count: consumers.length,
    producers: [],
    producers_total_count: 0,
  })

  const queuesHandled = (
    call: FakeCloudflareCall,
    accountId: string,
    [queueId = '', leaf = '', consumerId = '']: string[],
  ): Response => {
    const held = state.queues.filter((queue) => queue.accountId === accountId)
    if (!queueId) {
      if (call.method === 'GET') {
        const wanted = call.query.name ?? ''
        const found = held.filter(({ name }) => name.startsWith(wanted))
        return answer(found.map(queueShown), { page: 1, total_count: found.length })
      }
      const name = textOf(call.body.queue_name)
      if (held.some((queue) => queue.name === name)) {
        return refusal({ status: 409, code: 11009, message: 'Queue name is already taken' })
      }
      const made: FakeCloudflareQueue = {
        id: next('queue'),
        name,
        accountId,
        consumers: [],
        messages: [],
      }
      state.queues.push(made)
      return answer(queueShown(made))
    }
    const queue = held.find((each) => each.id === queueId)
    if (!queue) return missing(11000)
    if (leaf === 'consumers') {
      if (call.method === 'POST') {
        const script = textOf(call.body.script_name)
        if (!workerNamed(accountId, script)) return missing()
        if (queue.consumers.length > 0) {
          return refusal({ status: 409, code: 11004, message: 'This queue already has a consumer' })
        }
        queue.consumers.push({ id: next('consumer'), script, settings: call.body.settings })
        return answer(queueShown(queue).consumers.at(-1))
      }
      if (!queue.consumers.some(({ id }) => id === consumerId)) return missing(11000)
      queue.consumers = queue.consumers.filter(({ id }) => id !== consumerId)
      return answer(null)
    }
    if (call.method === 'DELETE') {
      state.queues = state.queues.filter((each) => each !== queue)
      return answer(null)
    }
    return answer(queueShown(queue))
  }

  const subscriptionShown = (held: FakeCloudflareSubscription) => ({
    id: held.id,
    name: held.name,
    enabled: held.enabled,
    source: { type: 'email.sending', zone_id: held.zoneId, domain: held.domain },
    destination: { type: 'queues.queue', queue_id: held.queueId },
    events: held.events,
  })

  const subscriptionsHandled = (
    call: FakeCloudflareCall,
    accountId: string,
    subscriptionId: string,
  ): Response => {
    const held = state.subscriptions.filter((each) => each.accountId === accountId)
    if (!subscriptionId) {
      if (call.method === 'GET') {
        const page = Number(call.query.page ?? 1)
        const size = Number(call.query.per_page ?? FAKE_CLOUDFLARE_PAGE)
        const found = held.filter(
          ({ queueId }) => !call.query.queue_id || queueId === call.query.queue_id,
        )
        const from = (page - 1) * size
        return answer(found.slice(from, from + size).map(subscriptionShown), {
          page,
          per_page: size,
          total_count: found.length,
        })
      }
      const source = recordOf(call.body.source)
      const queueId = textOf(recordOf(call.body.destination).queue_id)
      if (!state.queues.some(({ id }) => id === queueId)) return missing(11000)
      const about = state.subscriptions.some(
        ({ zoneId, domain }) => zoneId === textOf(source.zone_id) && domain === textOf(source.domain),
      )
      if (about) {
        return refusal({
          status: 405,
          code: 11020,
          message: 'Multiple subscriptions on same resource not supported',
        })
      }
      const made: FakeCloudflareSubscription = {
        id: next('sub'),
        accountId,
        name: textOf(call.body.name),
        enabled: call.body.enabled !== false,
        zoneId: textOf(source.zone_id),
        domain: textOf(source.domain),
        queueId,
        events: (call.body.events ?? []) as string[],
      }
      state.subscriptions.push(made)
      return answer(subscriptionShown(made))
    }
    const subscription = held.find(({ id }) => id === subscriptionId)
    if (!subscription) return missing(11000)
    if (call.method === 'DELETE') {
      state.subscriptions = state.subscriptions.filter((each) => each !== subscription)
    }
    if (call.method === 'PATCH' && typeof call.body.enabled === 'boolean') {
      subscription.enabled = call.body.enabled
    }
    return answer(subscriptionShown(subscription))
  }

  const workersHandled = (
    call: FakeCloudflareCall,
    accountId: string,
    [name = '', leaf = '']: string[],
  ): Response => {
    const held = workerNamed(accountId, name)
    if (call.method === 'PUT') {
      const { metadata, script } = call.body
      const told = recordOf(metadata)
      const made: FakeCloudflareWorker = {
        name,
        accountId,
        script: textOf(script),
        date: textOf(told.compatibility_date),
        bindings: (told.bindings ?? []) as FakeCloudflareWorker['bindings'],
      }
      if (!made.script || !textOf(told.main_module)) return invalid('No module was uploaded')
      if (held) Object.assign(held, made)
      else state.workers.push(made)
      return answer({ id: name })
    }
    if (!held) return missing()
    if (leaf === 'settings') {
      return answer({
        bindings: held.bindings.map(({ type, name: binding, text }) =>
          type === 'plain_text' ? { type, name: binding, text } : { type, name: binding },
        ),
      })
    }
    if (call.method !== 'DELETE') return answer({ id: name })
    if (state.queues.some(({ consumers }) => consumers.some(({ script }) => script === name))) {
      return refusal({ status: 400, code: 10064, message: 'This Worker still consumes a queue' })
    }
    state.workers = state.workers.filter((worker) => worker !== held)
    return answer(null)
  }

  const suppressionShown = (held: FakeCloudflareSuppression) => ({
    id: held.id,
    email: held.email,
    reason: held.reason,
    read_only: held.readOnly,
    note: held.note,
    created_at: momentOf(held.createdAt),
    expires_at: momentOf(held.expiresAt),
    scope: held.scope,
  })

  const heldForAll = (accountId: string, email: string): FakeCloudflareSuppression | undefined =>
    state.suppressions.find(
      (entry) =>
        entry.accountId === accountId && entry.email === email && entry.scope.type === 'account',
    )

  const suppressionMade = (
    accountId: string,
    email: string,
    note: unknown,
  ): FakeCloudflareSuppression => {
    const made: FakeCloudflareSuppression = {
      id: next('supp'),
      accountId,
      email,
      reason: 'manual',
      readOnly: false,
      note: textOf(note) || null,
      createdAt: now(),
      expiresAt: null,
      scope: { type: 'account' },
    }
    state.suppressions.push(made)
    return made
  }

  const suppressionListed = (accountId: string, email: string, note: unknown) => {
    if (!email.includes('@')) return { status: 'invalid', error: 'Invalid email' }
    if (state.balking.includes(email)) {
      state.balking = state.balking.toSpliced(state.balking.indexOf(email), 1)
      return { status: 'error', error: 'Unexpected error' }
    }
    const held = heldForAll(accountId, email)
    if (held?.readOnly) return { status: 'skipped', error: 'Managed by Cloudflare' }
    if (held) Object.assign(held, { expiresAt: null, note: textOf(note) || null })
    const { id } = held ?? suppressionMade(accountId, email, note)
    return { status: 'processed', id }
  }

  const suppressionsListed = (call: FakeCloudflareCall, accountId: string): Response => {
    const at = now()
    state.lists = state.lists.filter((asked) => at - asked < FAKE_CLOUDFLARE_LISTS_WINDOW_MS)
    if (state.lists.length >= FAKE_CLOUDFLARE_LISTS_MAX) {
      return refusal({ status: 429, message: state.listsOften })
    }
    state.lists.push(at)
    const given = Array.isArray(call.body.items) ? call.body.items.map(recordOf) : []
    if (given.length > FAKE_CLOUDFLARE_LISTED_MAX) return invalid('Too many items')
    const emails = given.map(({ email }) => textOf(email).toLowerCase())
    const items = given.flatMap(({ note }, index) => {
      const email = emails[index] ?? ''
      return emails.indexOf(email) === index
        ? [{ index, email, scope: { type: 'account' }, ...suppressionListed(accountId, email, note) }]
        : []
    })
    const countOf = (wanted: string): number =>
      items.filter(({ status }) => status === wanted).length
    return answer({
      items,
      total: given.length,
      deduplicated: given.length - items.length,
      processed: countOf('processed'),
      skipped: countOf('skipped'),
      invalid: countOf('invalid'),
      errors: countOf('error'),
    })
  }

  const suppressionsHandled = (
    call: FakeCloudflareCall,
    accountId: string,
    suppressionId: string,
  ): Response => {
    const held = state.suppressions.filter((each) => each.accountId === accountId)
    if (!suppressionId) {
      if (call.method === 'GET') {
        const { email, search = '', reason, scope_type, per_page, cursor } = call.query
        const found = held
          .filter(
            (entry) =>
              (!email || entry.email === email) &&
              (!search || (search.endsWith('@') ? entry.email.startsWith(search) : entry.email === search)) &&
              (!reason || entry.reason === reason) &&
              (!scope_type || entry.scope.type === scope_type),
          )
          .toSorted((one, other) => other.createdAt - one.createdAt)
        const from = Number(cursor ?? 0)
        const size = Number(per_page ?? FAKE_CLOUDFLARE_LIST_PAGE)
        if (!(size >= 1 && size <= FAKE_CLOUDFLARE_LIST_PAGE_MAX)) return invalid('per_page')
        const more = from + size < found.length
        return answer(found.slice(from, from + size).map(suppressionShown), {
          per_page: size,
          next_cursor: more ? String(from + size) : null,
        })
      }
      const email = textOf(call.body.email).toLowerCase()
      const { id, scope } =
        heldForAll(accountId, email) ?? suppressionMade(accountId, email, call.body.note)
      return answer({ id, scope })
    }
    if (suppressionId === 'bulk') return suppressionsListed(call, accountId)
    const entry = held.find(({ id }) => id === suppressionId)
    if (!entry) return missing(10000)
    if (call.method === 'DELETE') {
      if (entry.readOnly) {
        return refusal({ status: 403, code: 10102, message: 'This entry is read only' })
      }
      state.suppressions = state.suppressions.filter((each) => each !== entry)
    }
    return answer(suppressionShown(entry))
  }

  const isListed = (accountId: string, domain: string, email: string): boolean =>
    state.suppressions.some(
      (entry) =>
        entry.accountId === accountId &&
        entry.email === email &&
        (entry.scope.type === 'account' || entry.scope.value === domain),
    )

  const headerProblem = (headers: Record<string, unknown>): string | null => {
    const given = new Map<string, string>()
    let listed = 0
    let total = 0
    for (const [name, value] of Object.entries(headers)) {
      const lower = name.toLowerCase()
      const text = textOf(value)
      const size = new TextEncoder().encode(text).byteLength
      if (!FAKE_CLOUDFLARE_OWN_HEADER.test(name)) {
        if (!FAKE_CLOUDFLARE_LISTED_HEADER.test(name)) return `Header '${name}' is not allowed.`
        listed += 1
      }
      const isWrong = !text || FAKE_CLOUDFLARE_LINE_BREAK.test(text) || given.has(lower)
      if (isWrong || FAKE_CLOUDFLARE_HEADER_SHAPES.get(lower)?.test(text) === false) {
        return `Header '${name}' value is invalid.`
      }
      if (size > FAKE_CLOUDFLARE_HEADER_MAX) return `Header '${name}' value exceeds 2048 byte limit.`
      total += name.length + size + FAKE_CLOUDFLARE_HEADER_LINE
      given.set(lower, text)
    }
    const link = given.get(FAKE_CLOUDFLARE_LINK_HEADER) ?? ''
    if (given.has(FAKE_CLOUDFLARE_POST_HEADER) && !link.includes(FAKE_CLOUDFLARE_SAFE_LINK)) {
      return "Header 'List-Unsubscribe-Post' requires List-Unsubscribe with an HTTPS URI."
    }
    if (listed > FAKE_CLOUDFLARE_HEADERS_MAX) return `${listed} allowlisted headers provided, maximum is 20.`
    return total > FAKE_CLOUDFLARE_HEADERS_BYTES ? 'Total custom headers payload exceeds 16KB limit.' : null
  }

  const letterProblem = (body: Record<string, unknown>, recipients: string[]): string | null => {
    const unknown = Object.keys(body).find((field) => !FAKE_CLOUDFLARE_SEND_FIELDS.includes(field))
    if (unknown) return `Unrecognized key: ${unknown}`
    const all = [addressOf(body.from), ...addressesOf(body.reply_to), ...recipients]
    if (all.some((address) => !FAKE_CLOUDFLARE_PRINTABLE.test(address))) return 'Invalid address'
    if (recipients.length === 0) return 'No recipients'
    if (recipients.length > FAKE_CLOUDFLARE_RECIPIENTS_MAX) return 'Too many recipients'
    if (!textOf(body.subject)) return 'subject is required'
    if (!textOf(body.text) && !textOf(body.html)) return 'text or html is required'
    const files = Array.isArray(body.attachments) ? body.attachments.map(recordOf) : []
    for (const file of files) {
      if (Object.keys(file).some((field) => !FAKE_CLOUDFLARE_FILE_FIELDS.includes(field))) {
        return 'Unrecognized key in attachments'
      }
      if (!textOf(file.filename) || !textOf(file.type) || !textOf(file.content)) {
        return 'An attachment is not whole'
      }
      if ((file.disposition === 'inline') !== Boolean(file.content_id)) {
        return 'content_id goes with an inline attachment'
      }
    }
    return headerProblem(recordOf(body.headers))
  }

  const sent = (call: FakeCloudflareCall, accountId: string): Response => {
    const { body } = call
    const recipients = FAKE_CLOUDFLARE_RECIPIENT_FIELDS.flatMap((field) => addressesOf(body[field]))
    const problem = letterProblem(body, recipients)
    if (problem) return invalid(problem)
    const from = domainOf(addressOf(body.from))
    const zoneIds = new Set(
      state.zones.flatMap((zone) => (zone.accountId === accountId ? [zone.id] : [])),
    )
    const sender = state.senders.find(
      ({ zoneId, name, enabled }) => zoneIds.has(zoneId) && name === from && enabled,
    )
    if (!sender) {
      return refusal({ status: 403, code: 10204, message: FAKE_CLOUDFLARE_WORDS.SENDER })
    }
    const fault = state.faults[0]?.lost ? undefined : state.faults.shift()
    if (fault) return refusal({ message: 'Refused', ...fault })
    const outside = recipients.some((address) => !state.verified.includes(address))
    if (state.mode !== FAKE_CLOUDFLARE_ANYONE && outside) {
      return refusal({ status: 403, code: 10208, message: FAKE_CLOUDFLARE_WORDS.PLAN })
    }
    const listed = new Set(recipients.filter((address) => isListed(accountId, from, address)))
    const open = recipients.filter((address) => !listed.has(address))
    const stops = !sender.drops || (open.length === 0 && !state.quietDrops)
    if (listed.size > 0 && stops) {
      return refusal({ status: 400, code: 10205, message: FAKE_CLOUDFLARE_WORDS.LISTED })
    }
    const messageId = `<${next('cf-')}@${from}>`
    state.sends.push({ accountId, messageId, body })
    return answer({
      message_id: messageId,
      delivered: open.filter((address) => state.local.includes(address)),
      queued: open.filter(
        (address) => !state.local.includes(address) && !state.dead.includes(address),
      ),
      permanent_bounces: open.filter((address) => state.dead.includes(address)),
      suppressed_recipients: [...listed],
    })
  }

  const accountHandled = (call: FakeCloudflareCall, accountId: string, rest: string[]): Response => {
    const [area = '', leaf = '', third = '', ...more] = rest
    if (!state.zones.some((zone) => zone.accountId === accountId)) return missing(10000)
    if (area === 'queues') return queuesHandled(call, accountId, rest.slice(1))
    if (area === 'event_subscriptions') return subscriptionsHandled(call, accountId, third)
    if (area === 'workers') return workersHandled(call, accountId, [third, ...more])
    if (area !== 'email' || leaf !== 'sending') return missing()
    if (third === 'send') return sent(call, accountId)
    if (third === 'suppressions') return suppressionsHandled(call, accountId, more[0] ?? '')
    if (third === 'limits') {
      return answer({ quota: null, usage: null, recipient_mode: state.mode })
    }
    return third === 'reputation' ? answer({ status: state.standing }) : missing()
  }

  const handled = (call: FakeCloudflareCall): Response => {
    const zones = call.path === FAKE_CLOUDFLARE_ZONES
    const needs = FAKE_CLOUDFLARE_NEEDS.find(([shape]) => shape.test(call.path))?.[1] ?? ''
    if (call.token.length < FAKE_CLOUDFLARE_TOKEN_MIN) {
      return zones
        ? refusal({ status: 400, code: 6003, message: 'Invalid request headers' })
        : refusal({ status: 400, code: 9106, message: 'Authentication failed (status: 400)' })
    }
    if (call.token !== state.token) {
      return zones
        ? refusal({ status: 403, code: 9109, message: 'Invalid access token' })
        : refusal({ status: 401, code: 10000, message: 'Authentication error' })
    }
    if (state.barredFrom) {
      const message = `Cannot use the access token from location: ${state.barredFrom}`
      return refusal({ status: 403, code: 9109, message })
    }
    if (state.lacking.includes(needs)) {
      const code = needs === CLOUDFLARE_EMAIL_PERMISSIONS.SENDING ? 10102 : 10000
      return refusal({ status: 403, code, message: 'Authentication error' })
    }
    if (zones) {
      const size = Number(call.query.per_page ?? FAKE_CLOUDFLARE_ZONES_PAGE)
      if (size < FAKE_CLOUDFLARE_ZONES_PAGE_MIN || size > FAKE_CLOUDFLARE_ZONES_PAGE_MAX) {
        return refusal({ status: 400, code: 1068, message: 'Invalid value for per_page' })
      }
      const account = call.query['account.id'] ?? ''
      const found = state.zones.filter(
        ({ name, accountId }) =>
          (!call.query.name || name === call.query.name) && (!account || accountId === account),
      )
      return answer(found.slice(0, size).map(zoneShown), {
        page: 1,
        per_page: size,
        total_count: found.length,
      })
    }
    const [kind = '', id = '', ...rest] = call.path.split('/')
    if (kind === 'accounts') return accountHandled(call, id, rest)
    const zone = state.zones.find((each) => each.id === id)
    if (!zone || rest[0] !== 'email') return missing(10000)
    if (rest[1] === 'routing') return routingHandled(call, zone, rest.slice(2))
    return rest[1] === 'sending' ? sendersHandled(call, zone, rest.slice(3)) : missing()
  }

  const bodyOf = async (request: Request): Promise<Record<string, unknown>> => {
    const type = request.headers.get('content-type') ?? ''
    if (!type.startsWith('multipart/form-data')) {
      const text = await request.text()
      return text ? recordOf(JSON.parse(text)) : {}
    }
    const form = await request.formData()
    const metadata: unknown = JSON.parse(String(form.get('metadata') ?? '{}'))
    const module = form.get(textOf(recordOf(metadata).main_module))
    return { metadata, script: module instanceof Blob ? await module.text() : '' }
  }

  const tooMany = (): Response | null => {
    const at = now()
    if (at >= state.shutUntil) {
      const from = at - FAKE_CLOUDFLARE_REQUESTS_WINDOW_MS
      state.asked = [...state.asked.filter((each) => each > from), at]
      if (state.asked.length <= FAKE_CLOUDFLARE_REQUESTS_MAX) return null
      state.shutUntil = at + FAKE_CLOUDFLARE_REQUESTS_WINDOW_MS
    }
    return refusal({
      status: 429,
      code: FAKE_CLOUDFLARE_REQUESTS_CODE,
      message: 'Please wait and consider throttling your request speed',
      retryAfter: Math.ceil((state.shutUntil - at) / SECOND_MS),
    })
  }

  const fetcher = (async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    if (state.down) throw new TypeError('fetch failed')
    const request = new Request(input, init)
    const url = new URL(request.url)
    const call: FakeCloudflareCall = {
      method: request.method,
      path: url.pathname.split('/').slice(FAKE_CLOUDFLARE_PATH_START).join('/'),
      query: Object.fromEntries(url.searchParams.entries()),
      token: (request.headers.get('authorization') ?? '').replace('Bearer ', ''),
      body: await bodyOf(request),
    }
    state.calls.push(call)
    if (state.silent.some((end) => call.path.endsWith(end))) throw new TypeError('fetch failed')
    const fault = call.path.endsWith(FAKE_CLOUDFLARE_SEND) ? state.faults[0] : undefined
    const answered = fault?.untaken ? null : (tooMany() ?? handled(call))
    if (answered && !fault?.lost) return answered
    state.faults.shift()
    throw new DOMException('The operation timed out.', 'TimeoutError')
  }) as typeof fetch

  const running = async ({ script, bindings }: FakeCloudflareWorker) => {
    const text = `${FAKE_CLOUDFLARE_RELAY_PRELUDE}${script}\nexport const run = '${next('run')}'\n`
    const module = (await import(
      `${FAKE_CLOUDFLARE_MODULE_START}${btoa(text)}`
    )) as FakeCloudflareModule
    module.reachedBy((request) => {
      if (!reached) return Promise.reject(new TypeError('fetch failed'))
      return reached(request)
    }, now)
    return {
      handlers: module.default,
      env: Object.fromEntries(bindings.map(({ name, text: value }) => [name, value ?? ''])),
    }
  }

  const routeOf = (zone: FakeCloudflareZone, to: string): FakeCloudflareRuleBody | null => {
    const routing = routingOf(zone.id)
    if (!routing.names.includes(domainOf(to))) return null
    const plain = routing.subaddress ? to.replace(FAKE_CLOUDFLARE_SUBADDRESS, '@') : to
    const literal = state.rules.find(
      ({ zoneId, enabled, matchers }) =>
        zoneId === zone.id && enabled && [to, plain].includes(matchers[0]?.value ?? ''),
    )
    if (literal) return literal
    const all = state.catchAlls[zone.id]
    return domainOf(to) === zone.name && all?.enabled ? all : null
  }

  return {
    state,
    fetcher,
    reachedBy: (reach) => {
      reached = reach
    },
    zone: (name, more = {}) => {
      const made: FakeCloudflareZone = {
        id: next('zone'),
        name,
        status: 'active',
        accountId: FAKE_CLOUDFLARE_ACCOUNT,
        accountName: FAKE_CLOUDFLARE_ACCOUNT_NAME,
        ...more,
      }
      state.zones.push(made)
      return made
    },
    made: (route) => state.calls.filter((call) => `${call.method} ${call.path}` === route),
    tell: (kind, { at, eventId, ...told }) => {
      const domain = domainOf(told.sender)
      const takers = state.subscriptions.filter(
        (each) =>
          each.enabled &&
          each.domain === domain &&
          each.events.includes(`${FAKE_CLOUDFLARE_EVENT_NAME}${kind}`),
      )
      for (const { id, accountId, queueId, zoneId } of takers) {
        const queue = state.queues.find((each) => each.id === queueId)
        queue?.messages.push({
          attempts: 1,
          delaySeconds: null,
          body: {
            type: `${FAKE_CLOUDFLARE_EVENT_STEM}${kind}`,
            source: { type: 'email.sending', zoneId, domain },
            payload: { eventId: eventId ?? next('event'), terminal: kind !== 'deferred', ...told },
            metadata: {
              accountId,
              eventSubscriptionId: id,
              eventSchemaVersion: 1,
              eventTimestamp: new Date(at ?? now()).toISOString(),
            },
          },
        })
      }
      return takers.length
    },
    pump: async () => {
      let acked = 0
      let retried = 0
      for (const queue of state.queues) {
        const [consumer] = queue.consumers
        const worker = consumer && workerNamed(queue.accountId, consumer.script)
        if (!worker || queue.messages.length === 0) continue
        const { handlers, env } = await running(worker)
        const batch = queue.messages
        const settled = new Set<number>()
        await handlers.queue(
          {
            messages: batch.map((message, index) => ({
              body: message.body,
              attempts: message.attempts,
              ack: () => {
                settled.add(index)
              },
              retry: (options) => {
                message.delaySeconds = options?.delaySeconds ?? null
              },
            })),
          },
          env,
        )
        const kept = batch.filter((_, index) => !settled.has(index))
        for (const message of kept) message.attempts += 1
        queue.messages = kept
        acked += settled.size
        retried += kept.length
      }
      return { acked, retried }
    },
    arrive: async ({ from, to, raw }) => {
      const lower = to.toLowerCase()
      const zone = state.zones.find(
        ({ name }) => domainOf(lower) === name || domainOf(lower).endsWith(`.${name}`),
      )
      const rule = zone ? routeOf(zone, lower) : null
      const [action] = rule?.actions ?? []
      const worker =
        zone && action?.type === 'worker'
          ? workerNamed(zone.accountId, action.value?.[0] ?? '')
          : undefined
      if (!worker) return { taken: false, rejected: null, failed: 'No route' }
      const { handlers, env } = await running(worker)
      let rejected: string | null = null
      const body = new Response(raw).body ?? new ReadableStream<Uint8Array>()
      try {
        await handlers.email(
          {
            from,
            to,
            raw: body,
            setReject: (reason) => {
              rejected = reason
            },
          },
          env,
        )
      } catch (error) {
        return { taken: false, rejected, failed: error instanceof Error ? error.message : '' }
      }
      return { taken: rejected === null, rejected, failed: null }
    },
  }
}
