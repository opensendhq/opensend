import {
  OPEN_EMAIL_CODES,
  OPEN_EMAIL_FOREIGN_MX_DETAIL,
  OPEN_EMAIL_FOREIGN_MX_KIND,
  OPEN_EMAIL_LOG_SCOPE,
  OPEN_EMAIL_METHODS,
  OPEN_EMAIL_MX_HOST,
  OPEN_EMAIL_MX_PURPOSE,
  OPEN_EMAIL_RECEIVING_ON_DETAIL,
  OPEN_EMAIL_SPACES,
} from '#api/constants/open-email'
import {
  DASHBOARD_DNS_PUBLISH_OUTCOMES,
  DASHBOARD_DNS_RECEIVING_TITLE,
  DASHBOARD_DNS_STATES,
} from '#api/constants/dashboard-dns'
import type {
  DashboardDnsChoice,
  DashboardDnsPort,
  DashboardDnsPublishing,
} from '#api/types/interfaces/dashboard-dns'
import {
  DASHBOARD_DOMAIN_RECORD_TYPES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import { DashboardError, notFound, refused, refusedBecause } from '#api/lib/dashboard/errors'
import { openEmailFailureOf, openEmailReasonOf } from '#api/lib/dashboard/open-email-client'
import { openEmailDomainHeld } from '#api/lib/dashboard/open-email-domains'
import type { DashboardOpenEmail } from '#api/types/interfaces/open-email'
import type { DashboardDomainRow } from '#api/types/interfaces/dashboard'
import { DASHBOARD_DNS_TRAILING_DOT } from '#api/constants/dashboard'
import { OPEN_EMAIL_API_PATHS } from '#api/constants/vendor-paths'
import { fillPath } from '#api/constants/paths'
import { createLog } from '#api/lib/log'

const log = createLog(OPEN_EMAIL_LOG_SCOPE)

const refusalOf = (error: unknown): DashboardError => {
  if (error instanceof DashboardError) return error
  const failure = openEmailFailureOf(error)
  return failure.unreachable
    ? refused(DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE)
    : refusedBecause(DASHBOARD_REFUSALS.DNS_REFUSED, failure.message)
}

const notNow = (code: string): DashboardError =>
  refusedBecause(DASHBOARD_REFUSALS.DNS_REFUSED, openEmailReasonOf(code))

const mailHostOf = (record: string): string =>
  (record.trim().split(OPEN_EMAIL_SPACES).at(-1) ?? '')
    .replace(DASHBOARD_DNS_TRAILING_DOT, '')
    .toLowerCase()

const mailRecordsOf = async (link: DashboardOpenEmail, name: string): Promise<string[]> => {
  try {
    return await link.tools.lookup(name, DASHBOARD_DOMAIN_RECORD_TYPES.MX)
  } catch (error) {
    log.warn('open_email_mx_unseen', {
      domain: name,
      error: error instanceof Error ? error.message : String(error),
    })
    throw notNow(OPEN_EMAIL_CODES.MX_UNSEEN)
  }
}

const published = async (
  link: DashboardOpenEmail,
  domain: DashboardDomainRow,
  { connectionId }: DashboardDnsChoice,
): Promise<DashboardDnsPublishing> => {
  if (connectionId) throw notFound(DASHBOARD_OBJECTS.DNS_CONNECTION, connectionId)
  const held = await openEmailDomainHeld(link, domain.name)
  if (!held) throw notNow(OPEN_EMAIL_CODES.NOT_CLAIMED)
  const nothing: DashboardDnsPublishing = {
    outcome: DASHBOARD_DNS_PUBLISH_OUTCOMES.PUBLISHED,
    zoneName: null,
    connectionId: null,
    written: [],
    kept: 0,
    conflicts: [],
    failures: [],
    left: [],
    event: null,
  }
  if (!held.sendOnly) return nothing
  const ours = new Set([OPEN_EMAIL_MX_HOST, (held.mxHost ?? '').toLowerCase()])
  const standing = await mailRecordsOf(link, domain.name)
  const isForeign = (record: string): boolean => {
    const host = mailHostOf(record)
    return host !== '' && !ours.has(host)
  }
  if (standing.some(isForeign)) {
    return {
      ...nothing,
      conflicts: [
        {
          name: domain.name,
          type: DASHBOARD_DOMAIN_RECORD_TYPES.MX,
          purpose: OPEN_EMAIL_MX_PURPOSE,
          kind: OPEN_EMAIL_FOREIGN_MX_KIND,
          value: null,
          found: standing.map((record) => record.trim().replace(DASHBOARD_DNS_TRAILING_DOT, '')),
          detail: OPEN_EMAIL_FOREIGN_MX_DETAIL,
          replaceable: false,
        },
      ],
    }
  }
  await link.ask({
    method: OPEN_EMAIL_METHODS.PATCH,
    path: fillPath(OPEN_EMAIL_API_PATHS.DOMAIN, { domain: domain.name }),
    body: { sendOnly: false },
  })
  return {
    ...nothing,
    event: { title: DASHBOARD_DNS_RECEIVING_TITLE, detail: OPEN_EMAIL_RECEIVING_ON_DETAIL },
  }
}

const off = (): Promise<never> => Promise.reject(refused(DASHBOARD_REFUSALS.DNS_OFF))

export const openEmailDns = (link: DashboardOpenEmail): DashboardDnsPort => ({
  writer: null,
  returnsHere: false,
  turnsReceivingOn: true,
  connections: () => Promise.resolve(null),
  connect: off,
  claim: off,
  disconnect: off,
  zone: async (domain) => {
    try {
      const held = await openEmailDomainHeld(link, domain.name)
      return (
        held && {
          zone: null,
          zoneName: null,
          connectionId: null,
          account: null,
          candidates: [],
          state: held.sendOnly ? DASHBOARD_DNS_STATES.UNMANAGED : DASHBOARD_DNS_STATES.READY,
          publishedAt: null,
          error: null,
        }
      )
    } catch (error) {
      throw refusalOf(error)
    }
  },
  publish: async (domain, choice) => {
    try {
      return await published(link, domain, choice)
    } catch (error) {
      throw refusalOf(error)
    }
  },
})
