import {
  AMAZON_SES_DETAIL_JOIN,
  AMAZON_SES_DKIM_STATUSES,
  AMAZON_SES_DOMAIN_DETAILS,
  AMAZON_SES_DOMAINS_WAITING,
  AMAZON_SES_DOT,
  AMAZON_SES_LOG_SCOPE,
  AMAZON_SES_MARKS,
  AMAZON_SES_NAME_DEEP,
  AMAZON_SES_PART_WAITS_MS,
  AMAZON_SES_PARTING,
  AMAZON_SES_PARTS_MAX,
  AMAZON_SES_PLACE_JOIN,
  AMAZON_SES_PROVED,
  AMAZON_SES_RECORD_IDS,
  amazonSesOnlySends,
} from '#api/constants/amazon-ses'
import { AWS_CODES } from '#api/constants/aws'
import { DASHBOARD_DOMAIN_ACCOUNT_DETAIL } from '#api/constants/dashboard'
import { DASHBOARD_SERVER_SENDINGS } from '#api/constants/dashboard-host'
import { DASHBOARD_DOMAIN_STATUSES, DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { amazonSesDnsSetup } from '#api/lib/dashboard/amazon-ses-dns-setup'
import { amazonSesRefused, amazonSesSpread } from '#api/lib/dashboard/amazon-ses-failures'
import {
  amazonSesIdentityFound,
  amazonSesIdentityGone,
  amazonSesIdentityKept,
  amazonSesIdentityOf,
} from '#api/lib/dashboard/amazon-ses-identity'
import {
  amazonSesIdentityArn,
  amazonSesPlaceOf,
  amazonSesPlaceText,
  amazonSesTenantOf,
} from '#api/lib/dashboard/amazon-ses-place'
import {
  amazonSesRuleGone,
  amazonSesRuleKept,
  amazonSesRuleSetOf,
} from '#api/lib/dashboard/amazon-ses-receiving'
import { amazonSesParentsOf, amazonSesRecordsOf } from '#api/lib/dashboard/amazon-ses-records'
import { amazonSesAssociated, amazonSesParted } from '#api/lib/dashboard/amazon-ses-setup'
import { amazonSesPaused } from '#api/lib/dashboard/amazon-ses-tenant'
import { awsFailureOf } from '#api/lib/dashboard/aws-client'
import { serverOwnerAsks } from '#api/lib/dashboard/domain-sharing'
import { DashboardError, refusedBecause } from '#api/lib/dashboard/errors'
import { isUnreached } from '#api/lib/dashboard/send-refusal'
import { oneByOne } from '#api/lib/dashboard/turnstile'
import { createLog } from '#api/lib/log'
import type {
  AmazonSesAccount,
  AmazonSesArrival,
  AmazonSesClaim,
  AmazonSesDomainState,
  AmazonSesIdentity,
  AmazonSesPlace,
  AmazonSesRecordsRead,
  AmazonSesShared,
  DashboardAmazonSes,
} from '#api/types/interfaces/amazon-ses'
import type {
  DashboardAccountDomainPort,
  DashboardDomainLinked,
  DashboardDomainRow,
} from '#api/types/interfaces/dashboard'
import type { AmazonSesMark } from '#api/types/types/amazon-ses'

const log = createLog(AMAZON_SES_LOG_SCOPE)

const { DOMAIN_REFUSED } = DASHBOARD_REFUSALS

const { GIVEN, MADE, PROVED } = AMAZON_SES_MARKS

const tenantKeeps = async (
  link: DashboardAmazonSes,
  workspaceId: string,
  place: AmazonSesPlace,
): Promise<void> => {
  const tenant = amazonSesTenantOf(await link.stem(), workspaceId)
  const kept = (): Promise<void> =>
    amazonSesAssociated(link.ask, tenant, amazonSesIdentityArn(place))
  try {
    await kept()
  } catch (error) {
    if (!awsFailureOf(error).missing || !(await link.repaired(workspaceId))) throw error
    await kept()
  }
}

const ruleKept = async (
  link: DashboardAmazonSes,
  shared: AmazonSesShared,
  domain: string,
): Promise<boolean> => {
  const receiving = await link.receiving()
  const active = await amazonSesRuleSetOf(link.ask)
  if (!active) return false
  await amazonSesRuleKept(link, shared, receiving, active, domain)
  return true
}

const arrivalOf = async (
  link: DashboardAmazonSes,
  shared: AmazonSesShared,
  { name, records }: DashboardDomainRow,
): Promise<AmazonSesArrival> => {
  if (!link.receives) return { receiving: false, detail: amazonSesOnlySends(link.region) }
  try {
    if (!(await ruleKept(link, shared, name))) {
      link.setupLost()
      await ruleKept(link, await link.shared(), name)
    }
    return { receiving: true, detail: '' }
  } catch (error) {
    const { code, message, unreachable } = awsFailureOf(error)
    if (unreachable) throw error
    log.warn('amazon_ses_not_receiving', { domain: name, refusal: code })
    return {
      receiving: records.some(({ id }) => id === AMAZON_SES_RECORD_IDS.RECEIVING),
      detail: message,
    }
  }
}

const isProved = ({ ours, verified, dkim }: AmazonSesIdentity): boolean =>
  verified && (!ours || AMAZON_SES_PROVED.includes(dkim.status))

const stateOf = (
  identity: AmazonSesIdentity,
  account: AmazonSesAccount | null,
  isPaused: boolean,
  read: Pick<AmazonSesRecordsRead, 'seen' | 'proxied'>,
): AmazonSesDomainState => {
  const { FAILED, PENDING, VERIFIED } = DASHBOARD_DOMAIN_STATUSES
  const { checking, lost, paused, probation, proxied, sandbox, suspended, waiting } =
    AMAZON_SES_DOMAIN_DETAILS
  if (account?.suspended) return { status: FAILED, details: [suspended] }
  const standing = [
    isPaused ? paused : '',
    account?.probation ? probation : '',
    account && !account.production ? sandbox : '',
  ]
  const hidden = read.proxied ? proxied : ''
  if (!isProved(identity)) {
    return { status: PENDING, details: [hidden || (read.seen ? checking : waiting), ...standing] }
  }
  const slipping = identity.dkim.status === AMAZON_SES_DKIM_STATUSES.TEMPORARY_FAILURE
  return { status: VERIFIED, details: slipping ? [lost, hidden, ...standing] : standing }
}

const parted = async (
  link: DashboardAmazonSes,
  { name, workspaceId }: DashboardDomainRow,
  place: AmazonSesPlace,
): Promise<void> => {
  const stem = await link.stem()
  if (link.receives) await amazonSesRuleGone(link, stem, name)
  const accountId = await link.shared().then(
    (shared) => shared.accountId,
    () => place.accountId,
  )
  if (place.region !== link.region || place.accountId !== accountId) return
  await amazonSesParted(
    link.ask,
    amazonSesTenantOf(stem, workspaceId),
    amazonSesIdentityArn(place),
  )
}

const withheld = async (
  link: DashboardAmazonSes,
  row: DashboardDomainRow,
  place: AmazonSesPlace,
): Promise<DashboardDomainLinked> => {
  if (!amazonSesPlaceOf(row.platformDomainId)) {
    throw refusedBecause(DOMAIN_REFUSED, DASHBOARD_DOMAIN_ACCOUNT_DETAIL)
  }
  log.warn('amazon_ses_domain_withheld', { domain: row.name, workspaceId: row.workspaceId })
  await parted(link, row, place).catch((error: unknown) => {
    log.warn('amazon_ses_domain_left', { domain: row.name, refusal: awsFailureOf(error).code })
  })
  link.senderNoted(row, null)
  return {
    platformDomainId: null,
    platformRouteId: null,
    status: DASHBOARD_DOMAIN_STATUSES.PENDING,
    records: [],
    detail: DASHBOARD_DOMAIN_ACCOUNT_DETAIL,
    noted: true,
  }
}

const markOf = (
  { platformRouteId }: DashboardDomainRow,
  identity: AmazonSesIdentity,
): AmazonSesMark => {
  if (!identity.ours) return GIVEN
  const wasProved = platformRouteId === PROVED && !identity.made
  return wasProved || isProved(identity) ? PROVED : MADE
}

const completed = async (
  link: DashboardAmazonSes,
  row: DashboardDomainRow,
  { shared, place, found }: AmazonSesClaim,
): Promise<DashboardDomainLinked> => {
  const identity = await amazonSesIdentityKept(link, row.name, found)
  const arriving = arrivalOf(link, shared, row)
  const tying = tenantKeeps(link, row.workspaceId, place)
  const counting = link.pace.account(true)
  const pausing = amazonSesPaused(link, row.workspaceId)
  await Promise.allSettled([arriving, tying, counting, pausing])
  const [arrival, account, isPaused] = await Promise.all([arriving, counting, pausing, tying])
  const { records, details, ...read } = await amazonSesRecordsOf(
    link,
    row,
    identity,
    arrival.receiving,
  )
  const state = stateOf(identity, account, isPaused, read)
  link.senderNoted(row, place)
  return {
    platformDomainId: amazonSesPlaceText(place),
    platformRouteId: markOf(row, identity),
    status: state.status,
    records,
    detail: [...state.details, link.flow.trouble, arrival.detail, ...details]
      .filter(Boolean)
      .join(AMAZON_SES_DETAIL_JOIN),
    noted: true,
  }
}

const identityLeft = async (link: DashboardAmazonSes, domain: string): Promise<void> => {
  const identity = await amazonSesIdentityOf(link, domain)
  if (!identity?.ours) return
  try {
    await amazonSesSpread(
      link.tools.wait,
      AMAZON_SES_PARTING,
      () => amazonSesIdentityGone(link, domain),
      AMAZON_SES_PART_WAITS_MS,
    )
  } catch (error) {
    const { code, unreachable } = awsFailureOf(error)
    if (unreachable) throw error
    log.warn('amazon_ses_domain_left', { domain, refusal: code })
  }
}

const unmade = async (
  link: DashboardAmazonSes,
  row: DashboardDomainRow,
  place: AmazonSesPlace,
): Promise<void> => {
  for (const step of [() => parted(link, row, place), () => identityLeft(link, row.name)]) {
    try {
      await step()
    } catch (error) {
      const { code, unreachable } = awsFailureOf(error)
      log.warn('amazon_ses_domain_left', { domain: row.name, refusal: code })
      if (unreachable) return
    }
  }
}

const isAnswered = (error: unknown): boolean => {
  if (error instanceof DashboardError) return !isUnreached(error)
  const { status, unreachable } = awsFailureOf(error)
  return status !== null || !unreachable
}

const claimed = async (
  link: DashboardAmazonSes,
  row: DashboardDomainRow,
  askedBy: string | null,
  isAdded: boolean,
): Promise<DashboardDomainLinked> => {
  link.setupAged()
  await link.ready(row.workspaceId)
  const shared = await link.shared()
  const place = { region: link.region, accountId: shared.accountId, domain: row.name }
  const found = await amazonSesIdentityFound(link, row.name)
  const isTheirs =
    found.ours ||
    row.platformRouteId === GIVEN ||
    (await serverOwnerAsks(link.store, row, askedBy))
  if (!isTheirs) return withheld(link, row, place)
  try {
    return await completed(link, row, { shared, place, found })
  } catch (error) {
    const isOrphan = !row.platformDomainId && (found.made || (isAdded && found.ours))
    if (isOrphan && isAnswered(error)) await unmade(link, row, place)
    throw error
  }
}

const isHeld = async (link: DashboardAmazonSes, domain: string): Promise<boolean> => {
  if (domain.split(AMAZON_SES_DOT).length > AMAZON_SES_PARTS_MAX) {
    throw refusedBecause(DOMAIN_REFUSED, AMAZON_SES_NAME_DEEP)
  }
  for (const name of [domain, ...amazonSesParentsOf(domain)]) {
    const identity = await amazonSesIdentityOf(link, name)
    if (identity && (identity.verified || !identity.ours)) return true
  }
  return false
}

export const amazonSesDomains = (link: DashboardAmazonSes): DashboardAccountDomainPort => {
  const turns = oneByOne(AMAZON_SES_DOMAINS_WAITING)
  const asked = async <Answer>(work: () => Promise<Answer>): Promise<Answer> => {
    try {
      return await work()
    } catch (error) {
      throw amazonSesRefused(error, DOMAIN_REFUSED)
    }
  }
  const inTurn = <Answer>(
    { workspaceId }: DashboardDomainRow,
    work: () => Promise<Answer>,
  ): Promise<Answer> => asked(() => turns(workspaceId, work))
  return {
    account: [DASHBOARD_SERVER_SENDINGS.SES, link.region].join(AMAZON_SES_PLACE_JOIN),
    knows: ({ platformDomainId, workspaceId }) =>
      asked(async () => {
        const place = amazonSesPlaceOf(platformDomainId)
        if (place?.region !== link.region) return false
        await link.ready(workspaceId)
        return (await link.shared()).accountId === place.accountId
      }),
    held: (row) => inTurn(row, () => isHeld(link, row.name)),
    add: (row, askedBy = null) => inTurn(row, () => claimed(link, row, askedBy, true)),
    check: (row, askedBy = null) => inTurn(row, () => claimed(link, row, askedBy, false)),
    remove: async (row) => {
      const place = amazonSesPlaceOf(row.platformDomainId)
      if (!place) return
      await inTurn(row, async () => {
        try {
          await parted(link, row, place)
          await identityLeft(link, row.name)
        } catch (error) {
          const { code } = awsFailureOf(error)
          if (code !== AWS_CODES.KEY_REFUSED) {
            link.doubted.add(row.name)
            throw error
          }
          log.warn('amazon_ses_domain_left', { domain: row.name, refusal: code })
        }
        link.senderNoted(row, null)
      })
    },
    setupUrl: amazonSesDnsSetup(link),
  }
}
