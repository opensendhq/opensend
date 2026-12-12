import { STATUS_PAGE_REPORTED_HEAD } from '@/constants/status-page'
import { useStatusPage } from '@/hooks/use-status-page'
import { statusPageRows } from '@/lib/status-page'
import { ClockCounterClockwise } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { MoreLink } from '@repo/ui/components/more-link'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'
import { StatusDot } from '@repo/ui/components/status-dot'
import { STATUS_PAGE_URL } from '@repo/ui/constants/urls'
import { Link } from 'react-router'

export function SiteStatusReported() {
  const rows = statusPageRows(useStatusPage())

  if (rows.length === 0) {
    return (
      <EmptySlot
        framed
        icon={ClockCounterClockwise}
        title={m['site.status.historyEmptyTitle']()}
        description={m['site.status.historyEmptyLine']()}
        action={
          STATUS_PAGE_URL ? { label: m['site.status.reportedOpen'](), href: STATUS_PAGE_URL } : undefined
        }
      />
    )
  }

  return (
    <div className="grid gap-4">
      <ResponsiveTable
        flush
        label={m['site.status.reportedTable']()}
        head={STATUS_PAGE_REPORTED_HEAD()}
        rows={rows.map((row) => [row.entry.name, row.word()])}
        cell={(value, column, index) =>
          column === 0 ? (
            <Link to={rows[index].entry.url} className="font-medium">
              {value}
            </Link>
          ) : (
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <StatusDot status={rows[index].state} />
              {value}
            </span>
          )
        }
      />
      <MoreLink to={STATUS_PAGE_URL} external>
        {m['site.status.reportedOpen']()}
      </MoreLink>
    </div>
  )
}
