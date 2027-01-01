import {
  FAKE_OPEN_EMAIL_ACCOUNT,
  FAKE_OPEN_EMAIL_ACCOUNT_COUNT,
  FAKE_OPEN_EMAIL_BAD_CONTENT_TYPE,
  FAKE_OPEN_EMAIL_BATCH_MAX,
  FAKE_OPEN_EMAIL_CONTENT_ID_MAX,
  FAKE_OPEN_EMAIL_DELIVERY_RESERVED,
  FAKE_OPEN_EMAIL_DOMAIN_FIELDS,
  FAKE_OPEN_EMAIL_HEADER_NAME,
  FAKE_OPEN_EMAIL_HEADERS_MAX,
  FAKE_OPEN_EMAIL_HEX_PAD,
  FAKE_OPEN_EMAIL_HEX_RADIX,
  FAKE_OPEN_EMAIL_ID_PAD,
  FAKE_OPEN_EMAIL_KEY_MAX,
  FAKE_OPEN_EMAIL_MIXED,
  FAKE_OPEN_EMAIL_NO_LIMITS,
  FAKE_OPEN_EMAIL_OK,
  FAKE_OPEN_EMAIL_OWNERSHIP,
  FAKE_OPEN_EMAIL_PAGE,
  FAKE_OPEN_EMAIL_PAGE_MAX,
  FAKE_OPEN_EMAIL_PATTERN,
  FAKE_OPEN_EMAIL_PRIVATE_HOST,
  FAKE_OPEN_EMAIL_PUBLIC_URL,
  FAKE_OPEN_EMAIL_PUBLISHED_JOIN,
  FAKE_OPEN_EMAIL_RECEIVING,
  FAKE_OPEN_EMAIL_RECIPIENT_FIELDS,
  FAKE_OPEN_EMAIL_RESERVED_HEADERS,
  FAKE_OPEN_EMAIL_SENDING,
  FAKE_OPEN_EMAIL_SIGN_USES,
  FAKE_OPEN_EMAIL_THREAD_ID_MAX,
  FAKE_OPEN_EMAIL_THREAD_IDS_MAX,
  FAKE_OPEN_EMAIL_TOKEN,
  FAKE_OPEN_EMAIL_TRACE_HEADERS,
} from '#api/constants/fake-open-email'
import type {
  FakeOpenEmail,
  FakeOpenEmailCall,
  FakeOpenEmailDomain,
  FakeOpenEmailHook,
  FakeOpenEmailIdentity,
  FakeOpenEmailRecord,
  FakeOpenEmailRefusal,
  FakeOpenEmailState,
} from '#api/types/interfaces/fake-open-email'

const answer = (body: unknown, status: number = FAKE_OPEN_EMAIL_OK): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

const refusal = ({ status, error, extra, retryAfter }: FakeOpenEmailRefusal): Response =>
  new Response(
    JSON.stringify({
      error,
      ...extra,
      ...(retryAfter === undefined ? {} : { retryAfterSeconds: retryAfter }),
    }),
    {
      status,
      headers: {
        'content-type': 'application/json',
        ...(retryAfter === undefined ? {} : { 'retry-after': String(retryAfter) }),
      },
    },
  )

const missing = (): Response => refusal({ status: 404, error: 'not_found' })

const textOf = (given: unknown): string => (typeof given === 'string' ? given : '')

const recordOf = (given: unknown): Record<string, unknown> =>
  typeof given === 'object' && given !== null && !Array.isArray(given)
    ? (given as Record<string, unknown>)
    : {}

const domainOf = (address: string): string => address.split('@').pop()?.toLowerCase() ?? ''

const addressesOf = (given: unknown): string[] =>
  (Array.isArray(given) ? given : []).map((entry) =>
    textOf(recordOf(entry).email).toLowerCase(),
  )

const hookOf = (given: unknown): FakeOpenEmailHook | null => {
  const hook = recordOf(given)
  const url = textOf(hook.url)
  return url ? { url, secret: textOf(hook.secret) || null } : null
}

const hex = (buffer: ArrayBuffer): string =>
  [...new Uint8Array(buffer)]
    .map((byte) => byte.toString(FAKE_OPEN_EMAIL_HEX_RADIX).padStart(FAKE_OPEN_EMAIL_HEX_PAD, '0'))
    .join('')

export const fakeOpenEmail = (key: string, now: () => number = Date.now): FakeOpenEmail => {
  const state: FakeOpenEmailState = {
    calls: [],
    key,
    who: { type: 'account' },
    accountId: FAKE_OPEN_EMAIL_ACCOUNT,
    verificationToken: FAKE_OPEN_EMAIL_TOKEN,
    sandbox: false,
    down: false,
    refuseHooks: false,
    maxMailboxes: null,
    creationsLeft: null,
    maxEntries: null,
    settling: [],
    retryAfter: 120,
    published: [],
    taken: [],
    local: [],
    verified: [],
    domains: [],
    identities: [],
    routes: [],
    patterns: [],
    sends: [],
    answered: {},
    spent: [],
    counted: {},
    limits: { ...FAKE_OPEN_EMAIL_NO_LIMITS },
    lists: [],
    suppressions: [],
    faults: {},
  }
  let serial = 0
  const next = (prefix: string): string => {
    serial += 1
    return `${prefix}_${String(serial).padStart(FAKE_OPEN_EMAIL_ID_PAD, '0')}`
  }
  const seconds = (): number => Math.floor(now() / 1000)

  const isPublished = (domain: string, records: string): boolean =>
    state.published.includes([domain, records].join(FAKE_OPEN_EMAIL_PUBLISHED_JOIN))

  const proofOf = (domain: string): Omit<FakeOpenEmailRecord, 'ok' | 'found'> => ({
    kind: 'ownership',
    type: 'TXT',
    name: `_openemail.${domain}`,
    value: `openemail-verification=${state.verificationToken}`,
    purpose: 'Proves the domain is yours.',
    required: true,
  })

  const recordsOf = (held: FakeOpenEmailDomain): FakeOpenEmailRecord[] => {
    const { domain } = held
    const sending = isPublished(domain, FAKE_OPEN_EMAIL_SENDING)
    const receiving: FakeOpenEmailRecord[] = held.sendOnly
      ? []
      : [
          {
            kind: 'mx',
            type: 'MX',
            name: domain,
            value: held.mxHost ?? 'smtp.open.email',
            priority: 10,
            purpose: 'Receives mail.',
            required: true,
            ok: isPublished(domain, FAKE_OPEN_EMAIL_RECEIVING),
            found: [],
          },
        ]
    return [
      ...receiving,
      {
        kind: 'spf',
        type: 'CNAME',
        name: `oe-bounce.${domain}`,
        value: 'oe-bounce.open.email',
        purpose: 'The return path.',
        required: true,
        ok: sending,
        found: [],
      },
      {
        kind: 'dkim',
        type: 'CNAME',
        name: `oe1._domainkey.${domain}`,
        value: 'oe1.dkim.open.email',
        purpose: 'Signs mail.',
        required: true,
        ok: sending,
        found: [],
      },
      {
        kind: 'dkim',
        type: 'CNAME',
        name: `oe2._domainkey.${domain}`,
        value: 'oe2.dkim.open.email',
        purpose: 'Signs mail.',
        required: true,
        ok: sending,
        found: [],
      },
      {
        kind: 'dmarc',
        type: 'TXT',
        name: `_dmarc.${domain}`,
        value: `v=DMARC1; p=none; rua=mailto:${domain}@dmarc.open.email`,
        purpose: 'Tells receivers what to do with mail that fails.',
        required: false,
        ok: false,
        found: [],
      },
    ]
  }

  const domainShown = (held: FakeOpenEmailDomain) => ({
    domain: held.domain,
    enabled: true,
    sendOnly: held.sendOnly,
    receiveOnly: held.receiveOnly === true,
    mxHost: held.mxHost ?? null,
    sendVerified: held.sendVerified,
    sendHold: held.sendHold,
    receiving: !held.sendOnly,
    sending: held.sendVerified && held.sendHold === null,
    accountId: state.accountId,
  })

  const identityShown = (held: FakeOpenEmailIdentity) => ({
    id: held.id,
    accountId: state.accountId,
    primaryAddress: held.primaryAddress,
    ephemeral: held.ephemeral,
    hasMailStore: true,
  })

  const publicUrl = (url: string): boolean =>
    FAKE_OPEN_EMAIL_PUBLIC_URL.test(url) &&
    !FAKE_OPEN_EMAIL_PRIVATE_HOST.test(new URL(url).hostname.toLowerCase())

  const hookRefused = (hook: FakeOpenEmailHook | null): boolean =>
    hook !== null && (state.refuseHooks || !publicUrl(hook.url))

  const landsHere = (address: string): boolean => {
    const held = state.domains.find((each) => each.domain === domainOf(address))
    if (!held || held.sendOnly) return false
    return (
      state.routes.some((route) => route.address === address) ||
      state.patterns.some((pattern) => pattern.domain === held.domain && pattern.pattern === '*')
    )
  }

  const mailboxOf = (id: string): FakeOpenEmailIdentity | undefined =>
    state.identities.find((identity) => identity.id === id)

  const ownsAddress = (mailboxId: string, address: string): boolean => {
    const exact = state.routes.find((route) => route.address === address)
    if (exact) return exact.mailboxId === mailboxId
    const domain = domainOf(address)
    return state.patterns.some(
      (pattern) =>
        pattern.domain === domain && pattern.pattern === '*' && pattern.mailboxId === mailboxId,
    )
  }

  const usageOf = (scope: string, hour: number | null, day: number | null) => {
    const used = state.counted[scope] ?? 0
    return {
      messages: used,
      messagesHour: used,
      recipients: used,
      recipientsHour: used,
      msgsPerDay: day,
      msgsPerHour: hour,
      rcptsPerDay: null,
      rcptsPerHour: null,
      sendHold: null,
      windowSeconds: 86_400,
      burstWindowSeconds: 3_600,
    }
  }

  const overLimit = (mailboxId: string): boolean => {
    const mailbox = state.counted[mailboxId] ?? 0
    const account = state.counted[FAKE_OPEN_EMAIL_ACCOUNT_COUNT] ?? 0
    const { mailboxHour, mailboxDay, accountHour, accountDay } = state.limits
    return (
      (mailboxHour !== null && mailbox >= mailboxHour) ||
      (mailboxDay !== null && mailbox >= mailboxDay) ||
      (accountHour !== null && account >= accountHour) ||
      (accountDay !== null && account >= accountDay)
    )
  }

  const blocked = (address: string): boolean =>
    state.lists.some(
      (list) =>
        list.direction === 'outbound' &&
        list.verdict === 'block' &&
        list.entries.some((entry) => entry.pattern === address),
    )

  const sent = (call: FakeOpenEmailCall, mailboxId: string): Response => {
    const mailbox = mailboxOf(mailboxId)
    if (!mailbox) return missing()
    const from = textOf(recordOf(call.body.from).email).toLowerCase()
    if (!ownsAddress(mailboxId, from)) return refusal({ status: 403, error: 'sender_not_owned' })
    const domain = state.domains.find((held) => held.domain === domainOf(from))
    if (!domain?.sendVerified) return refusal({ status: 403, error: 'sending_disabled' })
    if (domain.sendHold) {
      return refusal({ status: 429, error: 'sending_paused', retryAfter: state.retryAfter })
    }
    const deliveryId = call.deliveryId ?? next('send')
    if (deliveryId.includes(FAKE_OPEN_EMAIL_DELIVERY_RESERVED)) {
      return refusal({ status: 400, error: 'reserved_delivery_id' })
    }
    const replayed = state.answered[deliveryId]
    if (replayed) return new Response(replayed, { status: FAKE_OPEN_EMAIL_OK })
    const names = Object.keys(recordOf(call.body.headers)).map((name) => name.toLowerCase())
    if (names.length > FAKE_OPEN_EMAIL_HEADERS_MAX) {
      return refusal({ status: 400, error: 'too_many_headers', extra: { field: 'headers' } })
    }
    const reserved = names.find((name) => FAKE_OPEN_EMAIL_RESERVED_HEADERS.includes(name))
    if (reserved) {
      return refusal({ status: 400, error: 'reserved_header', extra: { field: reserved } })
    }
    const trace = names.find((name) => FAKE_OPEN_EMAIL_TRACE_HEADERS.includes(name))
    if (trace) return refusal({ status: 400, error: 'trace_header', extra: { field: trace } })
    if (names.some((name) => !FAKE_OPEN_EMAIL_HEADER_NAME.test(name))) {
      return refusal({ status: 400, error: 'invalid_header_name', extra: { field: 'headers' } })
    }
    const files = Array.isArray(call.body.attachments) ? call.body.attachments : []
    const references = Array.isArray(call.body.references) ? call.body.references.map(textOf) : []
    const isTooLong =
      textOf(call.body.inReplyTo).length > FAKE_OPEN_EMAIL_THREAD_ID_MAX ||
      references.length > FAKE_OPEN_EMAIL_THREAD_IDS_MAX ||
      references.some((id) => id.length > FAKE_OPEN_EMAIL_THREAD_ID_MAX) ||
      files.some(
        (file) => textOf(recordOf(file).contentId).length > FAKE_OPEN_EMAIL_CONTENT_ID_MAX,
      )
    if (isTooLong) return refusal({ status: 400, error: 'validation_failed' })
    const badFile = files.findIndex((file) =>
      FAKE_OPEN_EMAIL_BAD_CONTENT_TYPE.test(textOf(recordOf(file).contentType)),
    )
    if (badFile >= 0) {
      return refusal({
        status: 400,
        error: 'invalid_content_type',
        extra: { field: `attachments[${badFile}]` },
      })
    }
    const recipients = FAKE_OPEN_EMAIL_RECIPIENT_FIELDS.flatMap((field) =>
      addressesOf(call.body[field]),
    )
    if (recipients.length === 0) return refusal({ status: 400, error: 'no_recipients' })
    if (overLimit(mailboxId)) {
      return refusal({ status: 429, error: 'rate_limited', retryAfter: state.retryAfter })
    }
    const owned = new Set(state.domains.map((held) => held.domain))
    const results = recipients.map((address) => {
      const leg = `${deliveryId}#rcpt:${address}`
      if (blocked(address)) {
        return { address, deliveryId: leg, status: 'failed', error: 'recipient_not_permitted' }
      }
      const outside = !owned.has(domainOf(address)) && !state.verified.includes(address)
      if (state.sandbox && outside) {
        return { address, deliveryId: leg, status: 'failed', error: 'recipient_not_verified' }
      }
      const fault = state.faults[address]?.shift()
      if (fault) return { address, deliveryId: leg, status: 'failed', error: fault }
      return {
        address,
        deliveryId: leg,
        status: state.local.includes(address) || landsHere(address) ? 'delivered' : 'queued',
      }
    })
    state.sends.push({ mailboxId, deliveryId, query: call.query, body: call.body })
    state.counted[mailboxId] = (state.counted[mailboxId] ?? 0) + 1
    state.counted[FAKE_OPEN_EMAIL_ACCOUNT_COUNT] =
      (state.counted[FAKE_OPEN_EMAIL_ACCOUNT_COUNT] ?? 0) + 1
    const body = JSON.stringify({ deliveryId, recipients: results })
    const failed = results.some((result) => result.status === 'failed')
    if (!failed) state.answered[deliveryId] = body
    return new Response(body, { status: failed ? FAKE_OPEN_EMAIL_MIXED : FAKE_OPEN_EMAIL_OK })
  }

  const identityMade = (call: FakeOpenEmailCall): Response => {
    const address = textOf(call.body.primaryAddress).toLowerCase()
    if (!state.domains.some((held) => held.domain === domainOf(address))) {
      return refusal({ status: 400, error: 'unknown_domain' })
    }
    const messageWebhook = hookOf(call.body.messageWebhook)
    const eventWebhook = hookOf(call.body.eventWebhook)
    const hooked = messageWebhook !== null || eventWebhook !== null
    const made = call.idempotencyKey
    if (hooked && !made) return refusal({ status: 400, error: 'idempotency_key_required' })
    if (made && made.length > FAKE_OPEN_EMAIL_KEY_MAX) {
      return refusal({ status: 400, error: 'idempotency_key_invalid' })
    }
    const body = JSON.stringify(call.body)
    if (made && state.spent.includes(made)) {
      return refusal({ status: 409, error: 'identity_deleted' })
    }
    const earlier = made ? state.identities.find((identity) => identity.made === made) : undefined
    if (earlier) {
      return earlier.body === body
        ? answer(identityShown(earlier))
        : refusal({ status: 409, error: 'idempotency_key_reused' })
    }
    if (hookRefused(messageWebhook) || hookRefused(eventWebhook)) {
      return refusal({ status: 400, error: 'validation_failed', extra: { issues: [] } })
    }
    if (state.routes.some((route) => route.address === address)) {
      return refusal({ status: 409, error: 'address_taken' })
    }
    if (state.maxMailboxes !== null && state.identities.length >= state.maxMailboxes) {
      return refusal({ status: 403, error: 'mailbox_limit_reached' })
    }
    if (state.creationsLeft !== null && state.creationsLeft <= 0) {
      return refusal({ status: 429, error: 'rate_limited', retryAfter: state.retryAfter })
    }
    if (state.creationsLeft !== null) state.creationsLeft -= 1
    const identity: FakeOpenEmailIdentity = {
      id: next('mbx'),
      primaryAddress: address,
      ephemeral: call.body.ephemeral === true,
      discardIncoming: false,
      messageWebhook,
      eventWebhook,
      made,
      body,
    }
    state.identities.push(identity)
    state.routes.push({ address, destinationType: 'mailbox', mailboxId: identity.id })
    return answer(identityShown(identity))
  }

  const domainClaimed = (call: FakeOpenEmailCall): Response => {
    const unknown = Object.keys(call.body).find(
      (field) => !FAKE_OPEN_EMAIL_DOMAIN_FIELDS.includes(field),
    )
    if (unknown) return refusal({ status: 400, error: 'validation_failed' })
    const domain = textOf(call.body.domain).toLowerCase()
    if (!isPublished(domain, FAKE_OPEN_EMAIL_OWNERSHIP)) {
      return refusal({
        status: 400,
        error: 'domain_not_verified',
        extra: { record: proofOf(domain) },
      })
    }
    const held = state.domains.find((each) => each.domain === domain)
    if (!held && state.taken.includes(domain)) {
      return refusal({ status: 409, error: 'domain_claimed_elsewhere' })
    }
    const claimed = held ?? {
      domain,
      sendVerified: false,
      sendHold: null,
      sendOnly: call.body.sendOnly === true,
    }
    if (!held) state.domains.push(claimed)
    if (isPublished(domain, FAKE_OPEN_EMAIL_SENDING) && !claimed.receiveOnly) {
      claimed.sendVerified = true
    }
    return answer({ ...domainShown(claimed), records: recordsOf(claimed) })
  }

  const domainHandled = (call: FakeOpenEmailCall, id: string, leaf: string): Response => {
    if (!id) return call.method === 'POST' ? domainClaimed(call) : missing()
    const name = decodeURIComponent(id).toLowerCase()
    if (call.method === 'DELETE') return domainDeleted(name)
    const held = state.domains.find((each) => each.domain === name)
    if (!held) return missing()
    if (leaf === 'dns') {
      return answer({
        domain: name,
        checkedAt: seconds(),
        cached: false,
        status: {},
        records: recordsOf(held),
      })
    }
    if (call.method === 'PATCH' && state.settling.includes(name)) {
      return refusal({ status: 409, error: 'domain_transition_in_progress' })
    }
    if (call.method === 'PATCH' && typeof call.body.sendOnly === 'boolean') {
      held.sendOnly = call.body.sendOnly
    }
    return answer(domainShown(held))
  }

  const domainDeleted = (domain: string): Response => {
    if (!state.domains.some((held) => held.domain === domain)) return missing()
    if (state.routes.some((route) => domainOf(route.address) === domain)) {
      return refusal({ status: 409, error: 'domain_has_routes' })
    }
    if (state.patterns.some((pattern) => pattern.domain === domain)) {
      return refusal({ status: 409, error: 'domain_has_patterns' })
    }
    state.domains = state.domains.filter((held) => held.domain !== domain)
    return answer({ deleted: true })
  }

  const listsHandled = (call: FakeOpenEmailCall, parts: string[]): Response => {
    const [, , listId = '', leaf = '', pattern = ''] = parts
    if (!listId) {
      if (call.method === 'GET') {
        const wanted = state.lists.filter(
          (list) =>
            (!call.query.direction || list.direction === call.query.direction) &&
            (!call.query.verdict || list.verdict === call.query.verdict) &&
            (!call.query.scopeKind || list.scopeKind === call.query.scopeKind),
        )
        return answer({ lists: wanted.map(({ entries: _entries, ...shown }) => shown) })
      }
      const name = textOf(call.body.name)
      if (state.lists.some((list) => list.name === name)) {
        return refusal({ status: 409, error: 'list_name_taken' })
      }
      const made = {
        id: next('lst'),
        name,
        scopeKind: textOf(call.body.scopeKind),
        scopeId: textOf(call.body.scopeId),
        direction: textOf(call.body.direction),
        verdict: textOf(call.body.verdict),
        entries: [],
      }
      state.lists.push(made)
      const { entries: _entries, ...shown } = made
      return answer(shown)
    }
    const list = state.lists.find((each) => each.id === listId)
    if (!list || leaf !== 'entries') return missing()
    const isListed = (given: string): boolean =>
      list.entries.some((entry) => entry.pattern === given)
    const isFull = (added: number): boolean =>
      state.maxEntries !== null && added > 0 && list.entries.length + added > state.maxEntries
    if (call.method === 'GET') {
      const from = Number(call.query.cursor ?? 0)
      const size = Number(call.query.limit ?? FAKE_OPEN_EMAIL_PAGE)
      if (size > FAKE_OPEN_EMAIL_PAGE_MAX) {
        return refusal({ status: 400, error: 'validation_failed' })
      }
      const sorted = list.entries.toSorted((one, other) => (one.pattern < other.pattern ? -1 : 1))
      const page = sorted.slice(from, from + size)
      const more = from + size < list.entries.length
      return answer({
        entries: page.map((entry) => ({ ...entry, expiresAt: null, hitCount: 0, lastHitAt: null })),
        ...(more ? { nextCursor: String(from + size) } : {}),
      })
    }
    if (call.method === 'POST' && pattern === 'batch') {
      const given = (Array.isArray(call.body.entries) ? call.body.entries : []).map((entry) =>
        textOf(recordOf(entry).pattern),
      )
      if (given.length === 0 || given.length > FAKE_OPEN_EMAIL_BATCH_MAX) {
        return refusal({ status: 400, error: 'validation_failed' })
      }
      const invalid = given.filter((each) => !FAKE_OPEN_EMAIL_PATTERN.test(each))
      const taken = given.filter((each) => !invalid.includes(each))
      const fresh = [...new Set(taken.map((each) => each.toLowerCase()))].filter(
        (each) => !isListed(each),
      )
      if (isFull(fresh.length)) return refusal({ status: 409, error: 'list_full' })
      for (const each of fresh) {
        list.entries.push({ pattern: each, note: null, createdAt: seconds() })
      }
      return answer({ added: fresh.length, invalid })
    }
    if (call.method === 'POST') {
      const given = textOf(call.body.pattern).toLowerCase()
      if (!FAKE_OPEN_EMAIL_PATTERN.test(given)) {
        return refusal({ status: 400, error: 'invalid_pattern' })
      }
      if (isFull(isListed(given) ? 0 : 1)) return refusal({ status: 409, error: 'list_full' })
      const earlier = list.entries.find((entry) => entry.pattern === given)
      const entry = earlier ?? { pattern: given, note: null, createdAt: seconds() }
      if (!earlier) list.entries.push(entry)
      return answer({ ...entry, expiresAt: null, hitCount: 0, lastHitAt: null })
    }
    const wanted = decodeURIComponent(pattern).toLowerCase()
    if (!list.entries.some((entry) => entry.pattern === wanted)) return missing()
    list.entries = list.entries.filter((entry) => entry.pattern !== wanted)
    return answer({ deleted: true })
  }

  const suppressionsHandled = (call: FakeOpenEmailCall, parts: string[]): Response => {
    const address = decodeURIComponent(parts[0] ?? '').toLowerCase()
    const accountId = call.query.accountId ?? null
    const shown = (row: (typeof state.suppressions)[number]) => ({
      address: row.address,
      reason: row.reason,
      detail: row.detail,
      eventCount: 1,
      firstEventAt: row.firstEventAt,
      lastEventAt: row.firstEventAt,
      sourceDeliveryId: null,
      ...(row.accountId ? { accountId: row.accountId } : {}),
    })
    if (!address) {
      if (!accountId) return refusal({ status: 403, error: 'system_credentials_required' })
      return answer({
        suppressions: state.suppressions.filter((row) => row.accountId === accountId).map(shown),
      })
    }
    const held = state.suppressions.find(
      (row) =>
        row.address === address &&
        (accountId ? row.accountId === accountId : row.reason === 'hard_bounce'),
    )
    if (!held) return missing()
    if (call.method === 'GET') return answer(shown(held))
    if (accountId) return refusal({ status: 403, error: 'system_credentials_required' })
    state.suppressions = state.suppressions.filter((row) => row !== held)
    return answer({ deleted: true })
  }

  const mailboxHandled = (call: FakeOpenEmailCall, id: string, leaf: string): Response => {
    const mailbox = mailboxOf(id)
    if (leaf === 'send') return sent(call, id)
    if (!mailbox) return missing()
    if (leaf === 'send-usage') {
      return answer(usageOf(id, state.limits.mailboxHour, state.limits.mailboxDay))
    }
    if (leaf === 'filtering') {
      mailbox.discardIncoming = call.body.discardIncoming === true
      return answer({ discardIncoming: mailbox.discardIncoming, trustContacts: true })
    }
    const hook = hookOf(call.body)
    if (hookRefused(hook)) return refusal({ status: 400, error: 'validation_failed' })
    if (leaf === 'message-webhook') mailbox.messageWebhook = hook
    else if (leaf === 'event-webhook') mailbox.eventWebhook = hook
    else return missing()
    return answer({ url: hook?.url ?? '', hasSecret: Boolean(hook?.secret) })
  }

  const handled = (call: FakeOpenEmailCall): Response => {
    if (call.key !== state.key) return refusal({ status: 401, error: 'unauthorized' })
    const [resource = '', id = '', leaf = '', ...rest] = call.path.split('/').slice(3)
    if (resource === 'auth') {
      return answer({ ...state.who, accountId: state.accountId, keyId: 'key_01', mailboxId: null })
    }
    if (resource === 'accounts') {
      if (id !== state.accountId) return missing()
      if (leaf === 'lists') return listsHandled(call, [id, leaf, ...rest])
      if (leaf === 'send-usage') {
        return answer({
          accountId: id,
          send: usageOf(
            FAKE_OPEN_EMAIL_ACCOUNT_COUNT,
            state.limits.accountHour,
            state.limits.accountDay,
          ),
        })
      }
      return answer({
        id,
        verificationToken: state.verificationToken,
        verifiedRecipientsOnly: state.sandbox,
        sendHold: null,
      })
    }
    if (resource === 'domains') return domainHandled(call, id, leaf)
    if (resource === 'identities') {
      if (!id) return identityMade(call)
      const held = mailboxOf(id)
      if (!held) return missing()
      if (call.method === 'GET') return answer(identityShown(held))
      state.identities = state.identities.filter((identity) => identity !== held)
      state.routes = state.routes.filter((route) => route.mailboxId !== id)
      if (held.made) state.spent.push(held.made)
      return answer({ deleted: true, restorable: false })
    }
    if (resource === 'routes') {
      const route = state.routes.find((each) => each.address === decodeURIComponent(id))
      return route ? answer(route) : missing()
    }
    if (resource === 'patterns') {
      if (call.method === 'GET') {
        return answer({
          patterns: state.patterns.filter(
            (pattern) => !call.query.domain || pattern.domain === call.query.domain,
          ),
        })
      }
      if (call.method === 'DELETE') {
        const before = state.patterns.length
        state.patterns = state.patterns.filter((pattern) => String(pattern.id) !== id)
        return state.patterns.length < before ? answer({ deleted: true }) : missing()
      }
      const domain = textOf(call.body.domain).toLowerCase()
      const pattern = textOf(call.body.pattern)
      if (state.patterns.some((each) => each.domain === domain && each.pattern === pattern)) {
        return refusal({ status: 409, error: 'pattern_exists' })
      }
      serial += 1
      const made = {
        id: serial,
        domain,
        pattern,
        destinationType: textOf(call.body.destinationType),
        mailboxId: textOf(call.body.mailboxId) || null,
      }
      state.patterns.push(made)
      return answer(made)
    }
    if (resource === 'mailboxes') return mailboxHandled(call, id, leaf)
    if (resource === 'suppressions') return suppressionsHandled(call, [id])
    return missing()
  }

  const fetcher = (async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    if (state.down) throw new TypeError('fetch failed')
    const request = new Request(input, init)
    const url = new URL(request.url)
    const text = await request.text()
    const call: FakeOpenEmailCall = {
      method: request.method,
      path: url.pathname,
      query: Object.fromEntries(url.searchParams.entries()),
      key: (request.headers.get('authorization') ?? '').replace('Bearer ', ''),
      deliveryId: request.headers.get('x-delivery-id'),
      idempotencyKey: request.headers.get('idempotency-key'),
      body: text ? recordOf(JSON.parse(text)) : {},
    }
    state.calls.push(call)
    return handled(call)
  }) as typeof fetch

  const signed = async (secret: string, payload: string): Promise<Headers> => {
    const signingKey = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      FAKE_OPEN_EMAIL_SIGN_USES,
    )
    const signature = hex(
      await crypto.subtle.sign('HMAC', signingKey, new TextEncoder().encode(payload)),
    )
    return new Headers({
      'content-type': 'application/json',
      'x-openemail-signature': `sha256=${signature}`,
    })
  }

  return {
    state,
    fetcher,
    signed,
    publish: (domain, records) => {
      state.published.push([domain, records].join(FAKE_OPEN_EMAIL_PUBLISHED_JOIN))
    },
    sent: () => state.sends,
    made: (route) =>
      state.calls.filter((call) => `${call.method} ${call.path}` === route),
  }
}
