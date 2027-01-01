import {
  CLOUDFLARE_EMAIL_DNS_PROBLEMS,
  CLOUDFLARE_EMAIL_DNS_SETTLED,
  CLOUDFLARE_EMAIL_DNS_STATUSES,
  CLOUDFLARE_EMAIL_RECORD_JOIN,
  CLOUDFLARE_EMAIL_SENDING_RECORD_ID,
  cloudflareEmailDnsProblem,
} from '#api/constants/cloudflare-email'
import {
  DASHBOARD_DNS_QUOTE,
  DASHBOARD_DNS_SPLIT,
  DASHBOARD_DNS_TRAILING_DOT,
} from '#api/constants/dashboard'
import {
  DASHBOARD_PLATFORM_APEX,
  DASHBOARD_PLATFORM_RECORD_TTL,
} from '#api/constants/dashboard-platform'
import { DASHBOARD_DOMAIN_STATUSES } from '#api/constants/dashboard-sets'
import type {
  cloudflareDnsProblem,
  cloudflareDnsStatus,
  cloudflareRecord,
} from '#api/lib/dashboard/cloudflare-email-shapes'
import { platformRecordHostOf, platformRecordTypeOf } from '#api/lib/dashboard/platform-domains'
import type {
  CloudflareEmailRecordGroup,
  CloudflareEmailSendingState,
} from '#api/types/interfaces/cloudflare-email'
import type { DashboardDomainRecordRow } from '#api/types/interfaces/dashboard'
import type { DashboardDomainStatus } from '#api/types/types/dashboard-sets'
import type { z } from 'zod'

const { VERIFIED, PENDING } = DASHBOARD_DOMAIN_STATUSES

export const cloudflareRecordValueOf = (content: string): string =>
  content
    .replace(DASHBOARD_DNS_SPLIT, '')
    .replace(DASHBOARD_DNS_QUOTE, '')
    .trim()
    .replace(DASHBOARD_DNS_TRAILING_DOT, '')

export const cloudflareRecordNameOf = (
  { name }: z.output<typeof cloudflareRecord>,
  zoneName: string,
): string => {
  const plain = name.trim().toLowerCase().replace(DASHBOARD_DNS_TRAILING_DOT, '')
  if (plain === '' || plain === DASHBOARD_PLATFORM_APEX) return zoneName
  return plain === zoneName || plain.endsWith(`.${zoneName}`) ? plain : `${plain}.${zoneName}`
}

export const cloudflareRecordRows = (
  records: readonly z.output<typeof cloudflareRecord>[],
  { group, zoneName, domain }: CloudflareEmailRecordGroup,
  statusOf: (record: z.output<typeof cloudflareRecord>) => DashboardDomainStatus,
): DashboardDomainRecordRow[] =>
  records.flatMap((record, index) => {
    const type = platformRecordTypeOf(record.type)
    if (!type) return []
    return [
      {
        id: [group, type.toLowerCase(), String(index)].join(CLOUDFLARE_EMAIL_RECORD_JOIN),
        type,
        host: platformRecordHostOf(cloudflareRecordNameOf(record, zoneName), domain),
        value: cloudflareRecordValueOf(record.content),
        priority: record.priority ?? null,
        ttl: DASHBOARD_PLATFORM_RECORD_TTL,
        status: statusOf(record),
      },
    ]
  })

const touchedBy = ({
  existing,
  missing,
  multiple,
}: z.output<typeof cloudflareDnsProblem>): z.output<typeof cloudflareRecord>[] =>
  [existing, missing, ...(multiple ?? [])].flatMap((record) => (record ? [record] : []))

export const cloudflareSendingStateOf = (
  { status, records, errors }: z.output<typeof cloudflareDnsStatus>,
  zoneName: string,
  domain: string,
): CloudflareEmailSendingState => {
  const settled = CLOUDFLARE_EMAIL_DNS_SETTLED.includes(status)
  const keyOf = (record: z.output<typeof cloudflareRecord>): string =>
    [record.type.toUpperCase(), cloudflareRecordNameOf(record, zoneName)].join(' ')
  const troubled = new Set(errors.flatMap(touchedBy).map(keyOf))
  const partly = status === CLOUDFLARE_EMAIL_DNS_STATUSES.MISCONFIGURED
  return {
    settled,
    records: cloudflareRecordRows(
      records,
      { group: CLOUDFLARE_EMAIL_SENDING_RECORD_ID, zoneName, domain },
      (record) => (settled || (partly && !troubled.has(keyOf(record))) ? VERIFIED : PENDING),
    ),
    problems: errors.flatMap((error) => {
      const problem = CLOUDFLARE_EMAIL_DNS_PROBLEMS[error.code]
      const [record] = touchedBy(error)
      const name = record ? cloudflareRecordNameOf(record, zoneName) : domain
      return problem ? [cloudflareEmailDnsProblem(name, problem)] : []
    }),
    refuses: false,
  }
}
