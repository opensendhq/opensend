import type { DashboardApiButtonProps } from '@/types/interfaces/design-system-api'
import { DASHBOARD_API_BUTTON } from '@/constants/dashboard-api-sections'
import { DASHBOARD_DOCS_KEY } from '@/constants/dashboard-commands'
import { ActionButton } from '@repo/ui/components/action-button'
import { BookOpenText } from '@phosphor-icons/react'
import { Hint } from '@repo/ui/components/hint'

export function DashboardApiButton({ onClick }: DashboardApiButtonProps) {
  return (
    <Hint label={DASHBOARD_API_BUTTON()}>
      <ActionButton
        type="button"
        variant="outline"
        size="sm"
        keys={DASHBOARD_DOCS_KEY}
        bind={false}
        aria-label={DASHBOARD_API_BUTTON()}
        onClick={onClick}
        className="px-2.5 max-sm:w-[calc(2rem+var(--control-grow))] max-sm:px-0"
      >
        <BookOpenText />
      </ActionButton>
    </Hint>
  )
}
