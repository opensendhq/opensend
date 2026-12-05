import {
  SITE_STATUS_PART_HEAD,
  siteStatusPartLook,
  siteStatusPartRows,
} from '@/constants/site-status'
import { useSiteStatus } from '@/hooks/use-site-status'
import { m } from '@repo/messages/paraglide/messages'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'
import { StatusDot } from '@repo/ui/components/status-dot'

export function SiteStatusParts() {
  const { state } = useSiteStatus()

  return (
    <ResponsiveTable
      flush
      label={m['site.status.partsTable']()}
      head={SITE_STATUS_PART_HEAD()}
      rows={siteStatusPartRows(state)}
      cell={(value, column, row) =>
        column === 1 ? (
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <StatusDot status={siteStatusPartLook(row, state)} />
            {value}
          </span>
        ) : (
          value
        )
      }
    />
  )
}
