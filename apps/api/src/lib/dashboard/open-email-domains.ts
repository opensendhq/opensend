import { DASHBOARD_SERVER_SENDINGS } from '#api/constants/dashboard-host'
import { DASHBOARD_PLATFORM_RECORD_TTL } from '#api/constants/dashboard-platform'
import { DASHBOARD_DOMAIN_STATUSES, DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import {
  OPEN_EMAIL_BUSY_STATUS,
  OPEN_EMAIL_CATCH_ALL,
  OPEN_EMAIL_CODES,
  OPEN_EMAIL_CONFLICT_STATUS,
  OPEN_EMAIL_DESTINATION_MAILBOX,
  OPEN_EMAIL_DETAIL_JOIN,
  OPEN_EMAIL_DOMAIN_DETAILS,
  OPEN_EMAIL_DOMAIN_KEPT_CODES,
  OPEN_EMAIL_HOLD_DISABLED,
  OPEN_EMAIL_HOOK_REFUSAL,
  OPEN_EMAIL_IDEMPOTENCY_HEADER,
  OPEN_EMAIL_KEY_JOIN,
  OPEN_EMAIL_LOG_SCOPE,
  OPEN_EMAIL_METHODS,
  OPEN_EMAIL_MISSING_STATUS,
  OPEN_EMAIL_OWNERSHIP_ID,
  OPEN_EMAIL_PAGE_LIMIT,
  OPEN_EMAIL_PAGES_MAX,
  OPEN_EMAIL_SENDER_KEY,
  OPEN_EMAIL_SENDER_KEY_LENGTH,
  OPEN_EMAIL_SENDER_LOCAL,
  OPEN_EMAIL_WEBHOOK_FORMAT,
} from '#api/constants/open-email'
import { fillPath } from '#api/constants/paths'
import { OPEN_EMAIL_API_PATHS } from '#api/constants/vendor-paths'
import { domainWayOf } from '#api/lib/dashboard/domains-held'
import { refused, refusedBecause } from '#api/lib/dashboard/errors'
import {
  OpenEmailFailure,
  openEmailFailureOf,
  openEmailReasonOf,
} from '#api/lib/dashboard/open-email-client'
import {
  openEmailDnsCheck,
  openEmailDomain,
  openEmailIdentity,
  openEmailPatterns,
  openEmailRecord,
  openEmailRoute,
} from '#api/lib/dashboard/open-email-shapes'
import {
  platformRecordHostOf,
  platformRecordTypeOf,
} from '#api/lib/dashboard/platform-domains'
import { serviceObject } from '#api/lib/dashboard/service-address'
import { createLog } from '#api/lib/log'
import type {
  DashboardDomainLinked,
  DashboardAccountDomainPort,
  DashboardDomainRecordRow,
  DashboardDomainRow,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardOpenEmail,
  OpenEmailDomainState,
  OpenEmailFailureFacts,
  OpenEmailHooks,
  OpenEmailSenderSetup,
} from '#api/types/interfaces/open-email'
import type { z } from 'zod'

const log = createLog(OPEN_EMAIL_LOG_SCOPE)

const refusalOf = (failure: OpenEmailFailureFacts) =>
  failure.unreachable
    ? refused(DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE)
    : refusedBecause(DASHBOARD_REFUSALS.DOMAIN_REFUSED, failure.message)

const settled = (code: string): OpenEmailFailure =>
  new OpenEmailFailure({
    status: OPEN_EMAIL_CONFLICT_STATUS,
    code,
    message: openEmailReasonOf(code),
    retryAfter: null,
    body: {},
  })

const recordsOf = (
  records: z.output<typeof openEmailRecord>[],
  domain: string,
): DashboardDomainRecordRow[] =>
  records.flatMap((record, index) => {
    const type = platformRecordTypeOf(record.type)
    if (!type) return []
    return [
      {
        id: `${type.toLowerCase()}-${index}`,
        type,
        host: platformRecordHostOf(record.name, domain),
        value: record.value,
        priority: record.priority ?? null,
        ttl: DASHBOARD_PLATFORM_RECORD_TTL,
        status: record.ok
          ? DASHBOARD_DOMAIN_STATUSES.VERIFIED
          : DASHBOARD_DOMAIN_STATUSES.PENDING,
      },
    ]
  })

const senderAddressOf = (domain: string): string => `${OPEN_EMAIL_SENDER_LOCAL}@${domain}`

const isCatchAll = (pattern: string, domain: string): boolean =>
  pattern === OPEN_EMAIL_CATCH_ALL || pattern.toLowerCase() === `${OPEN_EMAIL_CATCH_ALL}@${domain}`

const patternsOf = async (
  link: DashboardOpenEmail,
  domain: string,
): Promise<z.output<typeof openEmailPatterns>['patterns']> => {
  const found: z.output<typeof openEmailPatterns>['patterns'] = []
  let cursor: string | undefined
  for (let page = 0; page < OPEN_EMAIL_PAGES_MAX; page += 1) {
    const answer = await link.ask({
      method: OPEN_EMAIL_METHODS.GET,
      path: OPEN_EMAIL_API_PATHS.PATTERNS,
      query: { domain, limit: OPEN_EMAIL_PAGE_LIMIT, ...(cursor ? { cursor } : {}) },
    })
    const read = openEmailPatterns.parse(answer.body)
    found.push(...read.patterns)
    cursor = read.nextCursor
    if (!cursor) break
  }
  return found
}

const adopted = async (link: DashboardOpenEmail, address: string): Promise<string> => {
  const route = openEmailRoute.parse(
    (
      await link.ask({
        method: OPEN_EMAIL_METHODS.GET,
        path: fillPath(OPEN_EMAIL_API_PATHS.ROUTE, { address }),
      })
    ).body,
  )
  if (route.destinationType !== OPEN_EMAIL_DESTINATION_MAILBOX || !route.mailboxId) {
    throw settled(OPEN_EMAIL_CODES.SENDER_TAKEN)
  }
  const identity = openEmailIdentity.parse(
    (
      await link.ask({
        method: OPEN_EMAIL_METHODS.GET,
        path: fillPath(OPEN_EMAIL_API_PATHS.IDENTITY, { identityId: route.mailboxId }),
      })
    ).body,
  )
  const ours = identity.ephemeral && identity.primaryAddress?.toLowerCase() === address
  if (!ours) throw settled(OPEN_EMAIL_CODES.SENDER_TAKEN)
  return route.mailboxId
}

const madeBare = async (link: DashboardOpenEmail, address: string): Promise<string> => {
  try {
    const answer = await link.ask({
      method: OPEN_EMAIL_METHODS.POST,
      path: OPEN_EMAIL_API_PATHS.IDENTITIES,
      body: { primaryAddress: address, ephemeral: true },
    })
    return openEmailIdentity.parse(answer.body).id
  } catch (error) {
    if (openEmailFailureOf(error).code !== OPEN_EMAIL_CODES.ADDRESS_TAKEN) throw error
    return adopted(link, address)
  }
}

const nothingKept = (link: DashboardOpenEmail, mailboxId: string): Promise<unknown> =>
  link.ask({
    method: OPEN_EMAIL_METHODS.PUT,
    path: fillPath(OPEN_EMAIL_API_PATHS.MAILBOX_FILTERING, { mailboxId }),
    body: { discardIncoming: true },
  })

const hooksSet = async (
  link: DashboardOpenEmail,
  mailboxId: string,
  hooks: OpenEmailHooks,
): Promise<string | null> => {
  try {
    await link.ask({
      method: OPEN_EMAIL_METHODS.PUT,
      path: fillPath(OPEN_EMAIL_API_PATHS.MAILBOX_MESSAGE_WEBHOOK, { mailboxId }),
      body: { url: hooks.inbound, secret: hooks.secret, format: OPEN_EMAIL_WEBHOOK_FORMAT },
    })
    await link.ask({
      method: OPEN_EMAIL_METHODS.PUT,
      path: fillPath(OPEN_EMAIL_API_PATHS.MAILBOX_EVENT_WEBHOOK, { mailboxId }),
      body: { url: hooks.events, secret: hooks.secret },
    })
    await nothingKept(link, mailboxId)
    return null
  } catch (error) {
    const failure = openEmailFailureOf(error)
    if (failure.unreachable) throw error
    return failure.status === OPEN_EMAIL_MISSING_STATUS ? OPEN_EMAIL_CODES.NOT_FOUND : failure.code
  }
}

const madeWhole = async (
  link: DashboardOpenEmail,
  domain: DashboardDomainRow,
  address: string,
  hooks: OpenEmailHooks,
): Promise<OpenEmailSenderSetup> => {
  const signature = await link.tools.hash(
    [
      domain.id,
      domain.platformRouteId ?? '',
      address,
      hooks.inbound,
      hooks.events,
      hooks.secret,
    ].join(OPEN_EMAIL_KEY_JOIN),
  )
  try {
    const answer = await link.ask({
      method: OPEN_EMAIL_METHODS.POST,
      path: OPEN_EMAIL_API_PATHS.IDENTITIES,
      headers: {
        [OPEN_EMAIL_IDEMPOTENCY_HEADER]: `${OPEN_EMAIL_SENDER_KEY}${signature.slice(0, OPEN_EMAIL_SENDER_KEY_LENGTH)}`,
      },
      body: {
        primaryAddress: address,
        ephemeral: true,
        messageWebhook: {
          url: hooks.inbound,
          secret: hooks.secret,
          format: OPEN_EMAIL_WEBHOOK_FORMAT,
        },
        eventWebhook: { url: hooks.events, secret: hooks.secret },
      },
    })
    const mailboxId = openEmailIdentity.parse(answer.body).id
    await nothingKept(link, mailboxId)
    return { mailboxId, refusal: null }
  } catch (error) {
    const failure = openEmailFailureOf(error)
    if (failure.code === OPEN_EMAIL_CODES.ADDRESS_TAKEN) {
      const mailboxId = await adopted(link, address)
      return { mailboxId, refusal: await hooksSet(link, mailboxId, hooks) }
    }
    if (failure.code !== OPEN_EMAIL_CODES.VALIDATION_FAILED) throw error
    const mailboxId = await madeBare(link, address)
    return { mailboxId, refusal: await hooksSet(link, mailboxId, hooks) }
  }
}

const catchAllSet = async (
  link: DashboardOpenEmail,
  domain: string,
  mailboxId: string,
): Promise<void> => {
  try {
    await link.ask({
      method: OPEN_EMAIL_METHODS.POST,
      path: OPEN_EMAIL_API_PATHS.PATTERNS,
      body: {
        domain,
        pattern: OPEN_EMAIL_CATCH_ALL,
        destinationType: OPEN_EMAIL_DESTINATION_MAILBOX,
        mailboxId,
      },
    })
  } catch (error) {
    if (openEmailFailureOf(error).code !== OPEN_EMAIL_CODES.PATTERN_EXISTS) throw error
    const taken = (await patternsOf(link, domain)).find((pattern) =>
      isCatchAll(pattern.pattern, domain),
    )
    const ours =
      taken?.destinationType === OPEN_EMAIL_DESTINATION_MAILBOX && taken.mailboxId === mailboxId
    if (!ours) throw settled(OPEN_EMAIL_CODES.CATCH_ALL_TAKEN)
  }
}

const senderSetup = async (
  link: DashboardOpenEmail,
  domain: DashboardDomainRow,
  hooks: OpenEmailHooks,
): Promise<OpenEmailSenderSetup> => {
  const address = senderAddressOf(domain.name)
  const known = domain.platformRouteId
  const refusal = known ? await hooksSet(link, known, hooks) : null
  const setup =
    known && refusal !== OPEN_EMAIL_CODES.NOT_FOUND
      ? { mailboxId: known, refusal }
      : await madeWhole(link, domain, address, hooks)
  await catchAllSet(link, domain.name, setup.mailboxId)
  return setup
}

const statusOf = (held: z.output<typeof openEmailDomain>): OpenEmailDomainState => {
  if (held.sendHold === OPEN_EMAIL_HOLD_DISABLED) {
    return {
      status: DASHBOARD_DOMAIN_STATUSES.FAILED,
      detail: OPEN_EMAIL_DOMAIN_DETAILS.disabled,
    }
  }
  if (held.sending) return { status: DASHBOARD_DOMAIN_STATUSES.VERIFIED, detail: '' }
  if (held.receiveOnly) {
    return {
      status: DASHBOARD_DOMAIN_STATUSES.PENDING,
      detail: OPEN_EMAIL_DOMAIN_DETAILS.onlyReceives,
    }
  }
  return {
    status: DASHBOARD_DOMAIN_STATUSES.PENDING,
    detail: held.sendHold ? OPEN_EMAIL_DOMAIN_DETAILS.paused : OPEN_EMAIL_DOMAIN_DETAILS.sending,
  }
}

const proofOf = (
  record: z.output<typeof openEmailRecord>,
  domain: string,
): DashboardDomainRecordRow[] =>
  recordsOf([record], domain).map((row) => ({ ...row, id: OPEN_EMAIL_OWNERSHIP_ID }))

const proofKept = (domain: DashboardDomainRow): DashboardDomainRecordRow[] =>
  domain.records
    .filter((row) => row.id === OPEN_EMAIL_OWNERSHIP_ID)
    .map((row) => ({ ...row, status: DASHBOARD_DOMAIN_STATUSES.VERIFIED }))

export const openEmailDomainHeld = async (
  link: DashboardOpenEmail,
  name: string,
): Promise<z.output<typeof openEmailDomain> | null> => {
  try {
    const answer = await link.ask({
      method: OPEN_EMAIL_METHODS.GET,
      path: fillPath(OPEN_EMAIL_API_PATHS.DOMAIN, { domain: name }),
    })
    return openEmailDomain.parse(answer.body)
  } catch (error) {
    if (openEmailFailureOf(error).status === OPEN_EMAIL_MISSING_STATUS) return null
    throw error
  }
}

const lookedUp = async (
  link: DashboardOpenEmail,
  name: string,
): Promise<z.output<typeof openEmailRecord>[]> => {
  const answer = await link.ask({
    method: OPEN_EMAIL_METHODS.POST,
    path: fillPath(OPEN_EMAIL_API_PATHS.DOMAIN_DNS_CHECK, { domain: name }),
  })
  return openEmailDnsCheck.parse(answer.body).records
}

const takenOf = async (
  link: DashboardOpenEmail,
  name: string,
): Promise<z.output<typeof openEmailDomain>> => {
  const known = await openEmailDomainHeld(link, name)
  if (known?.sendVerified) return { ...known, records: await lookedUp(link, name) }
  const answer = await link.ask({
    method: OPEN_EMAIL_METHODS.POST,
    path: OPEN_EMAIL_API_PATHS.DOMAINS,
    body: { domain: name, sendOnly: true },
  })
  return openEmailDomain.parse(answer.body)
}

const senderKept = (
  link: DashboardOpenEmail,
  { platformRouteId }: DashboardDomainRow,
): OpenEmailSenderSetup | null =>
  platformRouteId && link.hooksFresh(platformRouteId)
    ? { mailboxId: platformRouteId, refusal: null }
    : null

const claimed = async (
  link: DashboardOpenEmail,
  domain: DashboardDomainRow,
  kept: OpenEmailSenderSetup | null = null,
): Promise<DashboardDomainLinked> => {
  const hooks = await link.hooksFor(domain.workspaceId)
  let held: z.output<typeof openEmailDomain>
  try {
    held = await takenOf(link, domain.name)
  } catch (error) {
    const failure = openEmailFailureOf(error)
    if (failure.code !== OPEN_EMAIL_CODES.DOMAIN_NOT_VERIFIED) throw refusalOf(failure)
    const record = openEmailRecord.safeParse(serviceObject(failure.body).record)
    return {
      platformDomainId: domain.name,
      platformRouteId: null,
      status: DASHBOARD_DOMAIN_STATUSES.PENDING,
      records: record.success ? proofOf(record.data, domain.name) : [],
      detail: OPEN_EMAIL_DOMAIN_DETAILS.ownership,
      noted: true,
    }
  }
  const records = [
    ...(held.sendVerified ? [] : proofKept(domain)),
    ...recordsOf(held.records, domain.name),
  ]
  let setup: OpenEmailSenderSetup
  try {
    setup = kept ?? (await senderSetup(link, domain, hooks))
  } catch (error) {
    const failure = openEmailFailureOf(error)
    if (failure.status === OPEN_EMAIL_BUSY_STATUS) {
      return {
        platformDomainId: domain.name,
        platformRouteId: null,
        status: DASHBOARD_DOMAIN_STATUSES.PENDING,
        records,
        detail: OPEN_EMAIL_DOMAIN_DETAILS.crowded,
        noted: true,
      }
    }
    if (failure.unreachable) throw refusalOf(failure)
    log.warn('open_email_sender_refused', { domain: domain.name, refusal: failure.code })
    return {
      platformDomainId: domain.name,
      platformRouteId: null,
      status: DASHBOARD_DOMAIN_STATUSES.FAILED,
      records,
      detail: failure.message,
      noted: true,
    }
  }
  link.senderNoted(domain.workspaceId, domain.name, setup.mailboxId)
  if (!kept) {
    link.hooksDue(setup.mailboxId)
    if (!setup.refusal) link.hooksHeard(setup.mailboxId)
    await link.hooksNoted(
      domain.workspaceId,
      setup.refusal ? `${OPEN_EMAIL_HOOK_REFUSAL}${setup.refusal}` : null,
    )
  }
  const { status, detail } = statusOf(held)
  const sandbox =
    status === DASHBOARD_DOMAIN_STATUSES.VERIFIED &&
    (await link.account(domain.workspaceId).catch(() => null))?.sandbox
  const told = [
    setup.refusal ? OPEN_EMAIL_DOMAIN_DETAILS.unheard : '',
    sandbox ? OPEN_EMAIL_DOMAIN_DETAILS.sandbox : detail,
  ]
  return {
    platformDomainId: domain.name,
    platformRouteId: setup.mailboxId,
    status,
    records,
    detail: told.filter(Boolean).join(OPEN_EMAIL_DETAIL_JOIN),
    noted: true,
  }
}

const gone = async (work: () => Promise<unknown>, kept: readonly string[] = []): Promise<void> => {
  try {
    await work()
  } catch (error) {
    const failure = openEmailFailureOf(error)
    const settledElsewhere =
      failure.status === OPEN_EMAIL_MISSING_STATUS || kept.includes(failure.code)
    if (!settledElsewhere) throw error
  }
}

const removed = async (link: DashboardOpenEmail, domain: DashboardDomainRow): Promise<void> => {
  const mailboxId = domain.platformRouteId
  if (mailboxId) {
    const ours = (await patternsOf(link, domain.name)).filter(
      (pattern) => isCatchAll(pattern.pattern, domain.name) && pattern.mailboxId === mailboxId,
    )
    for (const pattern of ours) {
      await gone(() =>
        link.ask({
          method: OPEN_EMAIL_METHODS.DELETE,
          path: fillPath(OPEN_EMAIL_API_PATHS.PATTERN, { patternId: String(pattern.id) }),
        }),
      )
    }
    await gone(() =>
      link.ask({
        method: OPEN_EMAIL_METHODS.DELETE,
        path: fillPath(OPEN_EMAIL_API_PATHS.IDENTITY, { identityId: mailboxId }),
      }),
    )
  }
  await gone(
    () =>
      link.ask({
        method: OPEN_EMAIL_METHODS.DELETE,
        path: fillPath(OPEN_EMAIL_API_PATHS.DOMAIN, { domain: domain.name }),
      }),
    OPEN_EMAIL_DOMAIN_KEPT_CODES,
  )
}

export const openEmailHooksKept = async (
  link: DashboardOpenEmail,
  workspaceId: string,
  mailboxId: string,
): Promise<void> => {
  const hooks = await link.hooksFor(workspaceId)
  const refusal = await hooksSet(link, mailboxId, hooks)
  if (!refusal) link.hooksHeard(mailboxId)
  await link.hooksNoted(workspaceId, refusal ? `${OPEN_EMAIL_HOOK_REFUSAL}${refusal}` : null)
}

export const openEmailDomains = (link: DashboardOpenEmail): DashboardAccountDomainPort => ({
  account: DASHBOARD_SERVER_SENDINGS.OPENEMAIL,
  resumes: true,
  knows: async (domain) => domainWayOf(domain) === DASHBOARD_SERVER_SENDINGS.OPENEMAIL,
  held: async (domain) => {
    try {
      return (await openEmailDomainHeld(link, domain.name)) !== null
    } catch (error) {
      throw refusalOf(openEmailFailureOf(error))
    }
  },
  add: (domain) => claimed(link, domain),
  check: (domain) => claimed(link, domain),
  look: (domain) => claimed(link, domain, senderKept(link, domain)),
  remove: async (domain) => {
    if (domainWayOf(domain) !== DASHBOARD_SERVER_SENDINGS.OPENEMAIL) return
    link.senderNoted(domain.workspaceId, domain.name, null)
    try {
      await removed(link, domain)
    } catch (error) {
      const failure = openEmailFailureOf(error)
      if (failure.code === OPEN_EMAIL_CODES.UNAUTHORIZED) {
        log.warn('open_email_domain_left', { domain: domain.name, refusal: failure.code })
        return
      }
      throw refusalOf(failure)
    }
  },
})
