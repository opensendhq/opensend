import {
  CLOUDFLARE_EMAIL_ADDING_MS,
  CLOUDFLARE_EMAIL_CODES,
  CLOUDFLARE_EMAIL_DETAIL_JOIN,
  CLOUDFLARE_EMAIL_DNS_SETTLED,
  CLOUDFLARE_EMAIL_DOMAIN_DETAILS,
  CLOUDFLARE_EMAIL_LOG_SCOPE,
  CLOUDFLARE_EMAIL_LOST_CODES,
  CLOUDFLARE_EMAIL_METHODS,
  CLOUDFLARE_EMAIL_NO_MARKS,
  CLOUDFLARE_EMAIL_RECEIVING_RECORD_ID,
  CLOUDFLARE_EMAIL_RECEIVING_UNSEEN,
  CLOUDFLARE_EMAIL_REPUTATIONS,
  CLOUDFLARE_EMAIL_ROUTING_PAGES_MAX,
  CLOUDFLARE_EMAIL_SENDING_UNSEEN,
  CLOUDFLARE_EMAIL_TOKEN_CODES,
  CLOUDFLARE_EMAIL_VERIFIED_MODE,
  CLOUDFLARE_EMAIL_ZONE_ACTIVE,
  CLOUDFLARE_RELAY_REFUSAL,
} from '#api/constants/cloudflare-email'
import { CLOUDFLARE_EMAIL_PERMISSIONS } from '#api/constants/cloudflare-names'
import { DASHBOARD_SERVER_SENDINGS } from '#api/constants/dashboard-host'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import { fillPath } from '#api/constants/paths'
import { CLOUDFLARE_API_PATHS } from '#api/constants/vendor-paths'
import {
  cloudflareEmailFailureOf,
  cloudflareEmailIsShut,
  cloudflareEmailKindOf,
  cloudflareEmailRefusal,
  cloudflareEmailUnreached,
} from '#api/lib/dashboard/cloudflare-email-client'
import {
  cloudflareMarksText,
  cloudflarePlaceOf,
  cloudflarePlaceText,
} from '#api/lib/dashboard/cloudflare-email-place'
import {
  cloudflarePolicyFound,
  cloudflarePolicyRead,
} from '#api/lib/dashboard/cloudflare-email-policy'
import { cloudflareSendingStateOf } from '#api/lib/dashboard/cloudflare-email-records'
import {
  cloudflareEventsKept,
  cloudflareGone,
  cloudflarePlumbingGone,
} from '#api/lib/dashboard/cloudflare-email-relay'
import {
  cloudflareReceivingGone,
  cloudflareReceivingOf,
  cloudflareWorkspacesOf,
} from '#api/lib/dashboard/cloudflare-email-routing'
import {
  cloudflareDnsStatus,
  cloudflareLimits,
  cloudflareReputation,
  cloudflareSendingDomain,
} from '#api/lib/dashboard/cloudflare-email-shapes'
import { DashboardError, refusedBecause } from '#api/lib/dashboard/errors'
import { domainReadOf } from '#api/lib/dashboard/domains'
import { isLately } from '#api/lib/dashboard/lately'
import { createLog } from '#api/lib/log'
import type {
  CloudflareEmailAccountState,
  CloudflareEmailDomainFacts,
  CloudflareEmailHeard,
  CloudflareEmailHeld,
  CloudflareEmailMarks,
  CloudflareEmailPlace,
  CloudflareEmailReceivingState,
  CloudflareEmailSenderAsk,
  CloudflareEmailSendingState,
  CloudflareEmailZone,
  DashboardCloudflareEmail,
} from '#api/types/interfaces/cloudflare-email'
import type {
  DashboardAccountDomainPort,
  DashboardDomainLinked,
  DashboardDomainRow,
} from '#api/types/interfaces/dashboard'
import type { z } from 'zod'

const log = createLog(CLOUDFLARE_EMAIL_LOG_SCOPE)

const { SENDING } = CLOUDFLARE_EMAIL_PERMISSIONS

const refusalOf = (error: unknown): DashboardError => {
  if (error instanceof DashboardError) return error
  const failure = cloudflareEmailFailureOf(error)
  return failure.unreachable
    ? cloudflareEmailUnreached(failure)
    : refusedBecause(DASHBOARD_REFUSALS.DOMAIN_REFUSED, failure.message)
}

const zoneNeeded = async (
  link: DashboardCloudflareEmail,
  domain: string,
): Promise<CloudflareEmailZone> => {
  const zone = await link.zoneOf(domain, true)
  if (!zone) throw cloudflareEmailRefusal(CLOUDFLARE_EMAIL_CODES.NO_ZONE)
  if (zone.status !== CLOUDFLARE_EMAIL_ZONE_ACTIVE) {
    throw cloudflareEmailRefusal(CLOUDFLARE_EMAIL_CODES.ZONE_WAITING)
  }
  return zone
}

const sendersOf = async (
  link: DashboardCloudflareEmail,
  zoneId: string,
): Promise<z.output<typeof cloudflareSendingDomain>[]> => {
  const found: z.output<typeof cloudflareSendingDomain>[] = []
  for (let page = 1; page <= CLOUDFLARE_EMAIL_ROUTING_PAGES_MAX; page += 1) {
    const { result, info } = await link.ask({
      method: CLOUDFLARE_EMAIL_METHODS.GET,
      path: fillPath(CLOUDFLARE_API_PATHS.SENDING_DOMAINS, { zoneId }),
      ...(page > 1 ? { query: { page: String(page) } } : {}),
      needs: SENDING,
    })
    const given = Array.isArray(result) ? result : []
    found.push(
      ...given.flatMap((entry) => {
        const read = cloudflareSendingDomain.safeParse(entry)
        return read.success ? [read.data] : []
      }),
    )
    if (given.length === 0 || found.length >= Number(info.total_count ?? 0)) break
  }
  return found
}

const dropsSet = async (
  link: DashboardCloudflareEmail,
  zoneId: string,
  tag: string,
  domain: string,
): Promise<boolean> => {
  try {
    await link.ask({
      method: CLOUDFLARE_EMAIL_METHODS.PATCH,
      path: fillPath(CLOUDFLARE_API_PATHS.SENDING_DOMAIN, { zoneId, tag }),
      body: { drop_suppressed_recipients: true },
      needs: SENDING,
    })
    return true
  } catch (error) {
    log.warn('cloudflare_email_domain_not_set', {
      domain,
      refusal: cloudflareEmailFailureOf(error).code,
    })
    return false
  }
}

const senderNamed = async (
  link: DashboardCloudflareEmail,
  zoneId: string,
  name: string,
): Promise<z.output<typeof cloudflareSendingDomain> | null> =>
  (await sendersOf(link, zoneId)).find((sender) => sender.name.toLowerCase() === name) ?? null

const senderMade = async (
  link: DashboardCloudflareEmail,
  zoneId: string,
  name: string,
): Promise<string> => {
  try {
    const answer = await link.ask({
      method: CLOUDFLARE_EMAIL_METHODS.POST,
      path: fillPath(CLOUDFLARE_API_PATHS.SENDING_DOMAINS, { zoneId }),
      body: { name },
      needs: SENDING,
    })
    return cloudflareSendingDomain.parse(answer.result).tag
  } catch (error) {
    if (!cloudflareEmailFailureOf(error).unreachable) {
      link.sendersBegun.delete(name)
      throw error
    }
    const made = await senderNamed(link, zoneId, name)
    if (!made?.enabled) throw error
    return made.tag
  }
}

const senderKept = async (
  link: DashboardCloudflareEmail,
  zoneId: string,
  name: string,
  { madeHere, makes }: CloudflareEmailSenderAsk,
): Promise<CloudflareEmailHeld | null> => {
  const now = link.tools.now()
  const held = await senderNamed(link, zoneId, name)
  const begunAt = link.sendersBegun.get(name)
  const isBegun = begunAt !== undefined && isLately(begunAt, now, CLOUDFLARE_EMAIL_ADDING_MS)
  const made = madeHere || isBegun
  if (held?.enabled) {
    const { drop_suppressed_recipients: drops, tag } = held
    const stops = drops === false && !(made && (await dropsSet(link, zoneId, tag, name)))
    return { tag, made, stops }
  }
  if (!makes) return null
  if (!held) link.sendersBegun.set(name, now)
  const tag = await senderMade(link, zoneId, name)
  return { tag, made: made || !held, stops: !(await dropsSet(link, zoneId, tag, name)) }
}

const dnsStatusOf = async (
  link: DashboardCloudflareEmail,
  zoneId: string,
  tag: string,
  makes: boolean,
): Promise<z.output<typeof cloudflareDnsStatus>> => {
  const answer = await link.ask({
    method: CLOUDFLARE_EMAIL_METHODS.GET,
    path: fillPath(CLOUDFLARE_API_PATHS.SENDING_DOMAIN_DNS_STATUS, { zoneId, tag }),
    needs: SENDING,
  })
  const read = cloudflareDnsStatus.parse(answer.result)
  if (!makes || CLOUDFLARE_EMAIL_DNS_SETTLED.includes(read.status)) return read
  try {
    const repaired = await link.ask({
      method: CLOUDFLARE_EMAIL_METHODS.POST,
      path: fillPath(CLOUDFLARE_API_PATHS.SENDING_DOMAIN_DNS, { zoneId, tag }),
      needs: SENDING,
    })
    return cloudflareDnsStatus.parse(repaired.result)
  } catch (error) {
    if (cloudflareEmailFailureOf(error).unreachable) throw error
    return read
  }
}

const sendingOf = async (
  link: DashboardCloudflareEmail,
  zone: CloudflareEmailZone,
  { tag, made }: CloudflareEmailHeld,
  domain: DashboardDomainRow,
  makes: boolean,
): Promise<CloudflareEmailSendingState> => {
  const [told, found] = await Promise.all([
    dnsStatusOf(link, zone.id, tag, makes),
    cloudflarePolicyFound(link, domain),
  ])
  const state = cloudflareSendingStateOf(told, zone.name, domain.name)
  return cloudflarePolicyRead(link, domain, state, { found, made })
}

const receivingOf = async (
  link: DashboardCloudflareEmail,
  zone: CloudflareEmailZone,
  domain: DashboardDomainRow,
  marks: CloudflareEmailMarks,
): Promise<CloudflareEmailReceivingState> => {
  try {
    return await cloudflareReceivingOf(link, zone, domain, marks)
  } catch (error) {
    const failure = cloudflareEmailFailureOf(error)
    if (failure.unreachable) throw error
    return {
      receiving: marks.receiving,
      routed: marks.routed,
      records: domain.records.filter(({ id }) =>
        id.startsWith(CLOUDFLARE_EMAIL_RECEIVING_RECORD_ID),
      ),
      details: [failure.message],
    }
  }
}

const noteDropped = async (
  link: DashboardCloudflareEmail,
  { id, workspaceId }: DashboardDomainRow,
): Promise<void> => {
  const held = await link.linkOf(workspaceId)
  if (!held?.refusal?.startsWith(CLOUDFLARE_RELAY_REFUSAL)) return
  const domains = await link.store.rows(DASHBOARD_COLLECTIONS.DOMAINS, {
    workspaceId,
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })
  const isUnheard = domains.some(
    (domain) =>
      domain.id !== id &&
      cloudflarePlaceOf(domain.platformDomainId) !== null &&
      !link.marksOf(domain).heard,
  )
  if (!isUnheard) await link.noted(workspaceId, null)
}

const heardOf = async (
  link: DashboardCloudflareEmail,
  place: CloudflareEmailPlace,
  domain: DashboardDomainRow,
  before: boolean,
): Promise<CloudflareEmailHeard> => {
  const { workspaceId, name } = domain
  try {
    await cloudflareEventsKept(link, place, name)
    await noteDropped(link, domain)
    return { heard: true, detail: '' }
  } catch (error) {
    const failure = cloudflareEmailFailureOf(error)
    if (failure.unreachable && before) return { heard: true, detail: '' }
    log.warn('cloudflare_email_unheard', { workspaceId, domain: name, refusal: failure.code })
    await link.noted(workspaceId, `${CLOUDFLARE_RELAY_REFUSAL}${failure.code}`)
    return {
      heard: false,
      detail: [
        ...(failure.unreachable ? [] : [failure.message]),
        CLOUDFLARE_EMAIL_DOMAIN_DETAILS.unheard,
      ].join(CLOUDFLARE_EMAIL_DETAIL_JOIN),
    }
  }
}

const unseen = async <Answer>(
  first: boolean,
  work: Promise<Answer>,
  otherwise: Answer,
): Promise<Answer> => {
  try {
    return await work
  } catch (error) {
    if (first && cloudflareEmailFailureOf(error).unreachable) return otherwise
    throw error
  }
}

const accountOf = async (
  link: DashboardCloudflareEmail,
  accountId: string,
  domain: DashboardDomainRow,
): Promise<CloudflareEmailAccountState> => {
  const before = domainReadOf(domain)
  const read = async (
    path: string,
    detail: string,
    isSo: (result: unknown) => boolean,
  ): Promise<boolean> => {
    try {
      const { result } = await link.ask({
        method: CLOUDFLARE_EMAIL_METHODS.GET,
        path: fillPath(path, { accountId }),
        needs: SENDING,
      })
      return isSo(result)
    } catch (error) {
      return cloudflareEmailFailureOf(error).unreachable && before.includes(detail)
    }
  }
  const [verifiedOnly, suspended] = await Promise.all([
    read(
      CLOUDFLARE_API_PATHS.EMAIL_LIMITS,
      CLOUDFLARE_EMAIL_DOMAIN_DETAILS.verifiedOnly,
      (limits) =>
        cloudflareLimits.safeParse(limits).data?.recipient_mode === CLOUDFLARE_EMAIL_VERIFIED_MODE,
    ),
    read(
      CLOUDFLARE_API_PATHS.EMAIL_REPUTATION,
      CLOUDFLARE_EMAIL_DOMAIN_DETAILS.suspended,
      (reputation) =>
        cloudflareReputation.safeParse(reputation).data?.status ===
        CLOUDFLARE_EMAIL_REPUTATIONS.SUSPENDED,
    ),
  ])
  return { verifiedOnly, suspended }
}

const uses = (
  { tools }: DashboardCloudflareEmail,
  { createdAt, platformDomainId }: DashboardDomainRow,
  accountId: string,
): boolean =>
  platformDomainId
    ? cloudflarePlaceOf(platformDomainId)?.accountId === accountId
    : createdAt > tools.now() - CLOUDFLARE_EMAIL_ADDING_MS

const accountStillUsed = async (
  link: DashboardCloudflareEmail,
  { id }: DashboardDomainRow,
  accountId: string,
): Promise<boolean> => {
  const workspaces = await cloudflareWorkspacesOf(link)
  const held = await Promise.all(
    workspaces.map((workspaceId) =>
      link.store.rows(DASHBOARD_COLLECTIONS.DOMAINS, {
        workspaceId,
        limit: Number.MAX_SAFE_INTEGER,
        offset: 0,
      }),
    ),
  )
  return held.flat().some((domain) => domain.id !== id && uses(link, domain, accountId))
}

const removed = async (
  link: DashboardCloudflareEmail,
  domain: DashboardDomainRow,
  place: CloudflareEmailPlace,
  marks: CloudflareEmailMarks,
): Promise<void> => {
  const { zoneId, tag } = place
  const zone = await link.zoneOf(domain.name, true)
  const isSeen = zone?.id === zoneId
  if (zone && isSeen) {
    await cloudflareReceivingGone(link, zone, domain, marks)
    if (marks.made) {
      await cloudflareGone(() =>
        link.ask({
          method: CLOUDFLARE_EMAIL_METHODS.DELETE,
          path: fillPath(CLOUDFLARE_API_PATHS.SENDING_DOMAIN, { zoneId, tag }),
          needs: SENDING,
        }),
      )
    }
  }
  try {
    await cloudflarePlumbingGone(link, place, domain.name, () =>
      accountStillUsed(link, domain, place.accountId),
    )
  } catch (error) {
    if (isSeen || !cloudflareEmailIsShut(error)) throw error
    log.warn('cloudflare_email_domain_left', {
      domain: domain.name,
      refusal: cloudflareEmailKindOf(error),
    })
  }
  link.sendersBegun.delete(domain.name)
}

const takenBack = async (
  link: DashboardCloudflareEmail,
  domain: DashboardDomainRow,
  place: CloudflareEmailPlace,
  made: boolean,
): Promise<void> => {
  try {
    await removed(link, domain, place, { ...CLOUDFLARE_EMAIL_NO_MARKS, made, heard: true })
  } catch (error) {
    log.warn('cloudflare_email_domain_left', {
      domain: domain.name,
      refusal: cloudflareEmailKindOf(error),
    })
  }
}

const factsOf = async (
  link: DashboardCloudflareEmail,
  zone: CloudflareEmailZone,
  domain: DashboardDomainRow,
  held: CloudflareEmailHeld,
  makes: boolean,
): Promise<CloudflareEmailDomainFacts> => {
  const place = { accountId: zone.accountId, zoneId: zone.id, tag: held.tag }
  const before = link.marksOf(domain)
  const first = cloudflarePlaceOf(domain.platformDomainId) === null
  const hearing = heardOf(link, place, domain, before.heard)
  try {
    const [sending, receiving, told, account] = await Promise.all([
      unseen(
        first,
        sendingOf(link, zone, held, domain, makes),
        CLOUDFLARE_EMAIL_SENDING_UNSEEN,
      ),
      unseen(first, receivingOf(link, zone, domain, before), CLOUDFLARE_EMAIL_RECEIVING_UNSEEN),
      hearing,
      accountOf(link, zone.accountId, domain),
    ])
    return { sending, receiving, told, account }
  } catch (error) {
    await Promise.allSettled([hearing])
    if (first) await takenBack(link, domain, place, held.made)
    throw error
  }
}

const lostOf = (domain: DashboardDomainRow, detail: string): DashboardDomainLinked => ({
  platformDomainId: domain.platformDomainId ?? domain.name,
  platformRouteId: domain.platformRouteId,
  status: DASHBOARD_DOMAIN_STATUSES.FAILED,
  records: domain.records.map((record) => ({
    ...record,
    status: DASHBOARD_DOMAIN_STATUSES.PENDING,
  })),
  detail,
  noted: true,
})

const claimed = async (
  link: DashboardCloudflareEmail,
  domain: DashboardDomainRow,
  makes: boolean,
): Promise<DashboardDomainLinked> => {
  await link.ready(domain.workspaceId)
  const known = cloudflarePlaceOf(domain.platformDomainId)
  const zone = await zoneNeeded(link, domain.name)
  const { id: zoneId, accountId } = zone
  const isSame = known?.zoneId === zoneId
  if (!makes && !isSame) throw cloudflareEmailRefusal(CLOUDFLARE_EMAIL_CODES.NO_ZONE)
  const madeHere = link.marksOf(domain).made && isSame
  const held = await senderKept(link, zoneId, domain.name, { madeHere, makes })
  if (!held) return lostOf(domain, CLOUDFLARE_EMAIL_DOMAIN_DETAILS.gone)
  const place = { accountId, zoneId, tag: held.tag }
  const { sending, receiving, told, account } = await factsOf(link, zone, domain, held, makes)
  const marks = {
    made: held.made,
    heard: told.heard,
    receiving: receiving.receiving,
    routed: receiving.routed,
  }
  link.senderNoted(domain, { place, marks })
  link.sendersBegun.delete(domain.name)
  const waits = !sending.settled && sending.problems.length === 0
  const { FAILED, PENDING, VERIFIED } = DASHBOARD_DOMAIN_STATUSES
  const open = sending.settled ? VERIFIED : PENDING
  return {
    platformDomainId: cloudflarePlaceText(place),
    platformRouteId: cloudflareMarksText(marks),
    status: account.suspended ? FAILED : open,
    records: [...sending.records, ...receiving.records],
    detail: [
      account.suspended ? CLOUDFLARE_EMAIL_DOMAIN_DETAILS.suspended : '',
      ...sending.problems,
      waits ? CLOUDFLARE_EMAIL_DOMAIN_DETAILS.waiting : '',
      account.verifiedOnly ? CLOUDFLARE_EMAIL_DOMAIN_DETAILS.verifiedOnly : '',
      held.stops ? CLOUDFLARE_EMAIL_DOMAIN_DETAILS.stops : '',
      sending.refuses && domain.name === zone.name ? CLOUDFLARE_EMAIL_DOMAIN_DETAILS.refuses : '',
      told.detail,
      ...receiving.details,
    ]
      .filter(Boolean)
      .join(CLOUDFLARE_EMAIL_DETAIL_JOIN),
    noted: true,
  }
}

const lookedAt = async (
  link: DashboardCloudflareEmail,
  domain: DashboardDomainRow,
): Promise<DashboardDomainLinked> => {
  try {
    return await claimed(link, domain, false)
  } catch (error) {
    if (!CLOUDFLARE_EMAIL_LOST_CODES.includes(cloudflareEmailKindOf(error))) throw error
    return lostOf(domain, cloudflareEmailFailureOf(error).message)
  }
}

export const cloudflareEmailDomains = (
  link: DashboardCloudflareEmail,
): DashboardAccountDomainPort => {
  const asked = async <Answer>(work: () => Promise<Answer>): Promise<Answer> => {
    try {
      return await work()
    } catch (error) {
      throw refusalOf(error)
    }
  }
  const inTurn = <Answer>(
    { name }: DashboardDomainRow,
    work: () => Promise<Answer>,
  ): Promise<Answer> => asked(() => link.domainTurn(name, work))
  return {
    account: DASHBOARD_SERVER_SENDINGS.CLOUDFLARE,
    knows: (domain) =>
      asked(async () => {
        const place = cloudflarePlaceOf(domain.platformDomainId)
        return place !== null && (await link.zoneOf(domain.name))?.id === place.zoneId
      }),
    add: (domain) => inTurn(domain, () => claimed(link, domain, true)),
    check: (domain) => inTurn(domain, () => claimed(link, domain, true)),
    look: (domain) => inTurn(domain, () => lookedAt(link, domain)),
    remove: async (domain) => {
      const place = cloudflarePlaceOf(domain.platformDomainId)
      if (!place) return
      await inTurn(domain, async () => {
        try {
          await removed(link, domain, place, link.marksOf(domain))
        } catch (error) {
          const { code } = cloudflareEmailFailureOf(error)
          if (!CLOUDFLARE_EMAIL_TOKEN_CODES.includes(code)) {
            link.looks.doubted.add(domain.name)
            throw error
          }
          log.warn('cloudflare_email_domain_left', { domain: domain.name, refusal: code })
        }
        link.senderNoted(domain, null)
        await noteDropped(link, domain)
      })
    },
  }
}
