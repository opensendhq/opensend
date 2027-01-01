import {
  CLOUDFLARE_EMAIL_CODES,
  CLOUDFLARE_EMAIL_DKIM_LABEL,
  CLOUDFLARE_EMAIL_DKIM_PURPOSE,
  CLOUDFLARE_EMAIL_FOREIGN_MX_CODE,
  CLOUDFLARE_EMAIL_FOREIGN_MX_DETAIL,
  CLOUDFLARE_EMAIL_FOREIGN_MX_KIND,
  CLOUDFLARE_EMAIL_LOG_SCOPE,
  CLOUDFLARE_EMAIL_METHODS,
  CLOUDFLARE_EMAIL_MX_PURPOSE,
  CLOUDFLARE_EMAIL_NAME_TAKEN_KIND,
  CLOUDFLARE_EMAIL_RECEIVINGS,
  CLOUDFLARE_EMAIL_SPF_PURPOSE,
} from '#api/constants/cloudflare-email'
import { CLOUDFLARE_EMAIL_PERMISSIONS, CLOUDFLARE_NAME } from '#api/constants/cloudflare-names'
import { DASHBOARD_DOMAIN_NAME_FIELD } from '#api/constants/dashboard'
import {
  DASHBOARD_DNS_PUBLISH_OUTCOMES,
  DASHBOARD_DNS_STATES,
  DASHBOARD_DNS_ZONE_KINDS,
} from '#api/constants/dashboard-dns'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_DOMAIN_RECORD_TYPES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import { fillPath } from '#api/constants/paths'
import { CLOUDFLARE_API_PATHS } from '#api/constants/vendor-paths'
import {
  cloudflareEmailFailureOf,
  cloudflareEmailReasonOf,
  cloudflareEmailRefusal,
  cloudflareEmailUnreached,
} from '#api/lib/dashboard/cloudflare-email-client'
import { cloudflarePlaceOf } from '#api/lib/dashboard/cloudflare-email-place'
import {
  cloudflareRecordNameOf,
  cloudflareRecordValueOf,
} from '#api/lib/dashboard/cloudflare-email-records'
import { cloudflareRelayKept } from '#api/lib/dashboard/cloudflare-email-relay'
import {
  cloudflareAddressDropped,
  cloudflareAddressKept,
  cloudflareMailHostsOf,
  cloudflareReceivingRecords,
  cloudflareReceivingSet,
  cloudflareRecordMissing,
  cloudflareRoutingOf,
  cloudflareRoutingSettled,
} from '#api/lib/dashboard/cloudflare-email-routing'
import { DashboardError, notFound, refused, refusedBecause } from '#api/lib/dashboard/errors'
import { senderDomainName } from '#api/lib/dashboard/sender'
import { createLog } from '#api/lib/log'
import type {
  CloudflareEmailReceivingPlace,
  CloudflareEmailReceivingSet,
  CloudflareEmailZone,
  DashboardCloudflareEmail,
} from '#api/types/interfaces/cloudflare-email'
import type { cloudflareRecord } from '#api/lib/dashboard/cloudflare-email-shapes'
import type { DashboardAddressPort, DashboardDomainRow } from '#api/types/interfaces/dashboard'
import type {
  DashboardDnsChoice,
  DashboardDnsPort,
  DashboardDnsPublishing,
  DashboardDnsWritten,
} from '#api/types/interfaces/dashboard-dns'
import type { z } from 'zod'

const log = createLog(CLOUDFLARE_EMAIL_LOG_SCOPE)

const { ZONE_SETTINGS } = CLOUDFLARE_EMAIL_PERMISSIONS

const refusalOf = (error: unknown): DashboardError => {
  if (error instanceof DashboardError) return error
  const failure = cloudflareEmailFailureOf(error)
  return failure.unreachable
    ? cloudflareEmailUnreached(failure)
    : refusedBecause(DASHBOARD_REFUSALS.DNS_REFUSED, failure.message)
}

const switchedOn = async (
  link: DashboardCloudflareEmail,
  zoneId: string,
  name: string,
  before: boolean,
): Promise<boolean> => {
  try {
    await link.ask({
      method: CLOUDFLARE_EMAIL_METHODS.POST,
      path: fillPath(CLOUDFLARE_API_PATHS.ROUTING_DNS, { zoneId }),
      body: { name },
      needs: ZONE_SETTINGS,
    })
    return true
  } catch (error) {
    const failure = cloudflareEmailFailureOf(error)
    if (failure.code === CLOUDFLARE_EMAIL_FOREIGN_MX_CODE) return false
    if (failure.unreachable || !before) throw error
    return true
  }
}

const subaddressesTaken = (link: DashboardCloudflareEmail, zoneId: string): Promise<void> =>
  link
    .ask({
      method: CLOUDFLARE_EMAIL_METHODS.PATCH,
      path: fillPath(CLOUDFLARE_API_PATHS.ROUTING, { zoneId }),
      body: { support_subaddress: true },
      needs: ZONE_SETTINGS,
    })
    .then(
      () => undefined,
      (error: unknown) => {
        log.warn('cloudflare_email_subaddress_off', {
          refusal: cloudflareEmailFailureOf(error).code,
        })
      },
    )

const routesSet = async (
  link: DashboardCloudflareEmail,
  zone: CloudflareEmailZone,
  script: string,
  domain: DashboardDomainRow,
): Promise<CloudflareEmailReceivingSet | string> => {
  try {
    return await cloudflareReceivingSet(link, zone, script, domain)
  } catch (error) {
    const failure = cloudflareEmailFailureOf(error)
    if (failure.unreachable) throw error
    return failure.message
  }
}

const writtenOf = (
  record: z.output<typeof cloudflareRecord>,
  zoneName: string,
): DashboardDnsWritten => {
  const name = cloudflareRecordNameOf(record, zoneName)
  const isKey = name.includes(CLOUDFLARE_EMAIL_DKIM_LABEL)
  const other = isKey ? CLOUDFLARE_EMAIL_DKIM_PURPOSE : CLOUDFLARE_EMAIL_SPF_PURPOSE
  const isMail = record.type === DASHBOARD_DOMAIN_RECORD_TYPES.MX
  return {
    name,
    type: record.type,
    purpose: isMail ? CLOUDFLARE_EMAIL_MX_PURPOSE : other,
    merged: false,
  }
}

const published = async (
  link: DashboardCloudflareEmail,
  domain: DashboardDomainRow,
  { connectionId }: DashboardDnsChoice,
): Promise<DashboardDnsPublishing> => {
  if (connectionId) throw notFound(DASHBOARD_OBJECTS.DNS_CONNECTION, connectionId)
  const place = cloudflarePlaceOf(domain.platformDomainId)
  if (!place) throw cloudflareEmailRefusal(CLOUDFLARE_EMAIL_CODES.NO_SENDER)
  await link.ready(domain.workspaceId)
  const zone = await link.zoneOf(domain.name)
  if (zone?.id !== place.zoneId) throw cloudflareEmailRefusal(CLOUDFLARE_EMAIL_CODES.NO_ZONE)
  const marks = link.marksOf(domain)
  const { script } = await cloudflareRelayKept(link, zone.accountId)
  const [routing, needed, hosts] = await Promise.all([
    cloudflareRoutingOf(link, zone.id),
    cloudflareReceivingRecords(link, zone, domain),
    cloudflareMailHostsOf(link, domain),
  ])
  const nothing: DashboardDnsPublishing = {
    outcome: DASHBOARD_DNS_PUBLISH_OUTCOMES.PUBLISHED,
    zoneName: zone.name,
    connectionId: null,
    written: [],
    kept: 0,
    conflicts: [],
    failures: [],
    left: [],
  }
  const settled = domain.name === zone.name && cloudflareRoutingSettled(routing, needed, hosts)
  if (!settled && !(await switchedOn(link, zone.id, domain.name, marks.receiving !== null))) {
    const standing = await link.tools
      .lookup(domain.name, DASHBOARD_DOMAIN_RECORD_TYPES.MX)
      .catch(() => [])
    return {
      ...nothing,
      conflicts: [
        {
          name: domain.name,
          type: DASHBOARD_DOMAIN_RECORD_TYPES.MX,
          purpose: CLOUDFLARE_EMAIL_MX_PURPOSE,
          kind: CLOUDFLARE_EMAIL_FOREIGN_MX_KIND,
          value: null,
          found: standing.map(cloudflareRecordValueOf),
          detail: CLOUDFLARE_EMAIL_FOREIGN_MX_DETAIL,
          replaceable: false,
        },
      ],
    }
  }
  if (!routing.enabled && !routing.support_subaddress) await subaddressesTaken(link, zone.id)
  const { records } = needed
  const isNew = (record: (typeof records)[number]): boolean =>
    needed.missing === null || cloudflareRecordMissing(needed, record)
  const written = settled ? [] : records.filter(isNew).map((record) => writtenOf(record, zone.name))
  const answer = { ...nothing, written, kept: records.length - written.length }
  const set = await routesSet(link, zone, script, domain)
  if (typeof set === 'string') {
    return {
      ...answer,
      failures: [{ name: domain.name, purpose: CLOUDFLARE_EMAIL_MX_PURPOSE, error: set }],
    }
  }
  link.senderNoted(domain, {
    place,
    marks: {
      ...marks,
      receiving: set.receiving,
      routed: domain.name !== zone.name && routing.enabled,
    },
  })
  return {
    ...answer,
    conflicts: set.taken.map((address) => ({
      name: address,
      type: null,
      purpose: CLOUDFLARE_EMAIL_MX_PURPOSE,
      kind: CLOUDFLARE_EMAIL_NAME_TAKEN_KIND,
      value: null,
      found: [],
      detail: cloudflareEmailReasonOf(CLOUDFLARE_EMAIL_CODES.ADDRESS_ROUTED),
      replaceable: false,
    })),
    failures: set.failed.map(({ address, reason }) => ({
      name: address,
      purpose: CLOUDFLARE_EMAIL_MX_PURPOSE,
      error: reason,
    })),
  }
}

const off = (): Promise<never> => Promise.reject(refused(DASHBOARD_REFUSALS.DNS_OFF))

export const cloudflareEmailDns = (link: DashboardCloudflareEmail): DashboardDnsPort => ({
  writer: CLOUDFLARE_NAME,
  returnsHere: false,
  turnsReceivingOn: true,
  connections: () => Promise.resolve(null),
  connect: off,
  claim: off,
  disconnect: off,
  zone: async (domain) => {
    try {
      const isKnown = cloudflarePlaceOf(domain.platformDomainId) !== null
      const zone = isKnown ? await link.zoneOf(domain.name) : null
      return {
        zone: zone ? DASHBOARD_DNS_ZONE_KINDS.RESOLVED : DASHBOARD_DNS_ZONE_KINDS.NONE,
        zoneName: zone?.name ?? null,
        connectionId: null,
        account: zone?.accountName ?? null,
        candidates: [],
        state: link.marksOf(domain).receiving
          ? DASHBOARD_DNS_STATES.READY
          : DASHBOARD_DNS_STATES.UNMANAGED,
        publishedAt: null,
        error: null,
      }
    } catch (error) {
      throw refusalOf(error)
    }
  },
  publish: async (domain, choice) => {
    try {
      return await link.domainTurn(domain.name, () => published(link, domain, choice))
    } catch (error) {
      throw refusalOf(error)
    }
  },
})

const receivingPlaceOf = async (
  link: DashboardCloudflareEmail,
  address: string,
): Promise<CloudflareEmailReceivingPlace | null> => {
  const held = await link.store.findMany(
    DASHBOARD_COLLECTIONS.DOMAINS,
    DASHBOARD_DOMAIN_NAME_FIELD,
    senderDomainName(address),
  )
  for (const domain of held) {
    const place = cloudflarePlaceOf(domain.platformDomainId)
    const { receiving } = link.marksOf(domain)
    if (place && receiving) return { zoneId: place.zoneId, receiving }
  }
  return null
}

const addressKept = async (link: DashboardCloudflareEmail, address: string): Promise<void> => {
  const place = await receivingPlaceOf(link, address)
  if (!place) return
  try {
    await cloudflareAddressKept(link, place, address.toLowerCase())
  } catch (error) {
    const { code } = cloudflareEmailFailureOf(error)
    const isRouted = code === CLOUDFLARE_EMAIL_CODES.ADDRESS_ROUTED
    if (isRouted || place.receiving !== CLOUDFLARE_EMAIL_RECEIVINGS.ALL) throw error
    log.warn('cloudflare_email_rules_unseen', { refusal: code })
  }
}

export const cloudflareEmailAddresses = (link: DashboardCloudflareEmail): DashboardAddressPort => ({
  keep: async (address) => {
    try {
      await addressKept(link, address)
    } catch (error) {
      throw refusalOf(error)
    }
  },
  drop: async (address) => {
    try {
      const place = await receivingPlaceOf(link, address)
      if (place?.receiving !== CLOUDFLARE_EMAIL_RECEIVINGS.LISTED) return
      await cloudflareAddressDropped(link, place.zoneId, address.toLowerCase())
    } catch (error) {
      log.warn('cloudflare_email_rule_left', { refusal: cloudflareEmailFailureOf(error).code })
    }
  },
})
