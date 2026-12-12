import {
  DASHBOARD_IMPORT_ACTIVE,
  DASHBOARD_IMPORT_LABELS,
  DASHBOARD_IMPORT_WAITING,
  dashboardImportCounts,
  dashboardImportNote,
} from '@/constants/dashboard-import'
import { DashboardDomainPublish } from '@/components/dashboard/dashboard-domain-publish'
import type { DashboardImportReportProps } from '@/types/interfaces/dashboard-settings'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { Spinner } from '@repo/ui/components/spinner'

export function DashboardImportReport({ entry }: DashboardImportReportProps) {
  const active = DASHBOARD_IMPORT_ACTIVE.includes(entry.status)
  const reached = entry.step === null ? -1 : entry.resources.indexOf(entry.step)

  return (
    <>
      {entry.report.map((count) => {
        const label = DASHBOARD_IMPORT_LABELS[count.resource]?.()
        const waiting = active && entry.resources.indexOf(count.resource) > reached

        return (
          <SettingsRow
            key={count.resource}
            label={label}
            value={waiting ? DASHBOARD_IMPORT_WAITING() : dashboardImportCounts(count)}
            badge={entry.step === count.resource ? <Spinner className="size-3.5" /> : null}
            hint={
              count.notes.length > 0
                ? count.notes.map((note) =>
                    note.domainId ? (
                      <span
                        key={`${note.name}:${note.reason}`}
                        className="flex flex-wrap items-center gap-x-2 gap-y-1 py-0.5"
                      >
                        <span>{dashboardImportNote(label, note.name, note.reason)}</span>
                        <DashboardDomainPublish domainId={note.domainId} />
                      </span>
                    ) : (
                      <span key={`${note.name}:${note.reason}`} className="block">
                        {dashboardImportNote(label, note.name, note.reason)}
                      </span>
                    ),
                  )
                : undefined
            }
          />
        )
      })}
    </>
  )
}
