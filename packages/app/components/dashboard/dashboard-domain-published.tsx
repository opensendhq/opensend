import {
  DASHBOARD_DNS_RESULT_FAILED,
  DASHBOARD_DNS_RESULT_FIX,
  DASHBOARD_DNS_RESULT_LEFT,
  DASHBOARD_DNS_RESULT_MERGED,
  DASHBOARD_DNS_RESULT_NOTHING,
  DASHBOARD_DNS_RESULT_WRITTEN,
  dashboardDnsChoiceLine,
  dashboardDnsResultDescription,
} from '@/constants/dashboard-domain-copy'
import type { DashboardDomainPublishedProps } from '@/types/interfaces/dashboard-dns'
import { CheckCircle } from '@phosphor-icons/react'
import { Badge } from '@repo/ui/components/badge'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { EMPTY_SLOT_SIZES } from '@repo/ui/constants/ui'

export function DashboardDomainPublished({ answer, title }: DashboardDomainPublishedProps) {
  const rows =
    answer.written.length + answer.conflicts.length + answer.failures.length + answer.left.length

  return (
    <SettingsSection
      title={title}
      description={dashboardDnsResultDescription(answer.written.length, answer.kept)}
      className="mb-0"
    >
      {rows === 0 ? (
        <EmptySlot icon={CheckCircle} size={EMPTY_SLOT_SIZES.COMPACT} title={DASHBOARD_DNS_RESULT_NOTHING()} />
      ) : null}
      {answer.written.map((row) => (
        <SettingsRow
          key={`written:${row.name}:${row.type}`}
          label={row.name}
          value={row.type}
          hint={row.merged ? DASHBOARD_DNS_RESULT_MERGED() : DASHBOARD_DNS_RESULT_WRITTEN()}
        />
      ))}
      {answer.conflicts.map((row) => (
        <SettingsRow
          key={`conflict:${row.name}:${row.kind}`}
          label={row.name}
          value={
            row.type && row.found.length > 0
              ? dashboardDnsChoiceLine(row.type, row.found)
              : undefined
          }
          badge={<Badge variant="warning">{DASHBOARD_DNS_RESULT_FIX()}</Badge>}
          hint={row.detail}
        />
      ))}
      {answer.failures.map((row) => (
        <SettingsRow
          key={`failure:${row.name}:${row.purpose}`}
          label={row.name}
          badge={<Badge variant="danger">{DASHBOARD_DNS_RESULT_FAILED()}</Badge>}
          hint={row.error}
        />
      ))}
      {answer.left.map((row) => (
        <SettingsRow
          key={`left:${row.name}:${row.type}`}
          label={row.name}
          value={row.type}
          badge={<Badge variant="neutral">{DASHBOARD_DNS_RESULT_LEFT()}</Badge>}
          hint={row.detail}
        />
      ))}
    </SettingsSection>
  )
}
