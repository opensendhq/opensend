import {
  DASHBOARD_LOG_ERRORS_LINK,
  DASHBOARD_LOG_REASON_NOTE,
  DASHBOARD_LOG_REASON_TITLE,
} from '@/constants/dashboard-logs'
import type { DashboardLogReasonProps } from '@/types/interfaces/dashboard-logs'
import { ArrowSquareOut, WarningCircle } from '@phosphor-icons/react'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { PropertyList } from '@repo/ui/components/property-list'
import { DOCS_PATHS } from '@repo/api/constants/docs-paths'
import { logReasonOf } from '@/lib/dashboard-log-rows'
import { STATUS_TONES } from '@repo/ui/constants/ui'
import { Notice } from '@repo/ui/components/notice'
import { Button } from '@repo/ui/components/button'
import { Link } from 'react-router'

export function DashboardLogReason({ error, columns }: DashboardLogReasonProps) {
  return (
    <div data-demo="log-reason">
      <SectionHeading
        title={DASHBOARD_LOG_REASON_TITLE()}
        description={DASHBOARD_LOG_REASON_NOTE()}
        action={
          <Button asChild size="sm" variant="ghost">
            <Link to={DOCS_PATHS.ERRORS} target="_blank" className="no-underline">
              {DASHBOARD_LOG_ERRORS_LINK()}
              <ArrowSquareOut />
            </Link>
          </Button>
        }
      />
      <div className="bg-card rounded-surface grid gap-5 border p-6">
        <Notice tone={STATUS_TONES.BAD} icon={WarningCircle} className="animate-none">
          {error.message}
        </Notice>
        <PropertyList items={logReasonOf(error)} columns={columns} />
      </div>
    </div>
  )
}
