import { DASHBOARD_MISSING_ACTION, DASHBOARD_MISSING_TITLE } from '@/constants/dashboard-live'
import type { DashboardMissingProps } from '@/types/interfaces/dashboard-live'
import { m } from '@repo/messages/paraglide/messages'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { TONE_VALUES } from '@repo/ui/constants/ui'

export function DashboardMissing({ eyebrow, description, backHref, onRetry }: DashboardMissingProps) {
  return (
    <ShellPage eyebrow={eyebrow} title={DASHBOARD_MISSING_TITLE()} description={description}>
      <EmptySlot
        framed
        tone={TONE_VALUES.SEARCH}
        title={DASHBOARD_MISSING_TITLE()}
        action={{ label: DASHBOARD_MISSING_ACTION(), href: backHref }}
        secondaryAction={onRetry ? { label: m['dashboard.missing.tryAgain'](), onClick: onRetry } : undefined}
      />
    </ShellPage>
  )
}
