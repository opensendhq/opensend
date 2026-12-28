import {
  DASHBOARD_COMPOSER_UNNEEDED,
  DASHBOARD_COMPOSER_WARM_LOADS,
} from '@/constants/dashboard-composer-late'
import { useDashboardMayWrite } from '@/hooks/use-dashboard-may-write'
import type { ActionButtonProps } from '@repo/ui/types/interfaces/action-button'
import { ActionButton } from '@repo/ui/components/action-button'
import { useWarmChunks } from '@repo/ui/hooks/use-warm-chunks'
import { m } from '@repo/messages/paraglide/messages'
import { Hint } from '@repo/ui/components/hint'

export function DashboardWriteButton({ disabled, ...props }: ActionButtonProps) {
  const mayWrite = useDashboardMayWrite()
  useWarmChunks(mayWrite ? DASHBOARD_COMPOSER_WARM_LOADS : DASHBOARD_COMPOSER_UNNEEDED)

  return (
    <Hint label={mayWrite ? undefined : m['dashboard.composer.readOnly']()}>
      <span className="inline-flex">
        <ActionButton {...props} size="sm" disabled={disabled || !mayWrite} />
      </span>
    </Hint>
  )
}
