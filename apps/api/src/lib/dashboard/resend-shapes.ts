import {
  DASHBOARD_RESEND_CAPABILITIES,
  DASHBOARD_RESEND_DKIM_HOST,
  DASHBOARD_RESEND_RECORD_KINDS,
} from '#api/constants/dashboard-resend'
import type { domainRecordView, domainView } from '#api/lib/dashboard/schemas'
import type { suppressionView } from '#api/lib/dashboard/suppressions'
import type { z } from 'zod'

export const resendRecordOf = (
  record: z.output<typeof domainRecordView>,
): Record<string, unknown> => ({
  record: record.host.includes(DASHBOARD_RESEND_DKIM_HOST)
    ? DASHBOARD_RESEND_RECORD_KINDS.DKIM
    : DASHBOARD_RESEND_RECORD_KINDS.SPF,
  name: record.host,
  type: record.type,
  ttl: record.ttl,
  status: record.status,
  value: record.value,
  ...(record.priority === null ? {} : { priority: record.priority }),
})

export const resendDomainItemOf = (
  domain: z.output<typeof domainView>,
): Record<string, unknown> => ({
  id: domain.id,
  name: domain.name,
  status: domain.status,
  created_at: domain.createdAt,
  region: domain.region,
  capabilities: DASHBOARD_RESEND_CAPABILITIES,
})

export const resendDomainDataOf = (
  domain: z.output<typeof domainView>,
): Record<string, unknown> => ({
  ...resendDomainItemOf(domain),
  records: domain.records.map(resendRecordOf),
})

export const resendSuppressionOf = (
  entry: z.output<typeof suppressionView>,
): Record<string, unknown> => ({
  id: entry.id,
  email: entry.email,
  origin: entry.reason,
  source_id: null,
  created_at: entry.createdAt,
})
