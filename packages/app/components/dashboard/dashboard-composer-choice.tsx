import type { DashboardComposerChoiceProps } from '@/types/interfaces/dashboard-composer'
import { Button } from '@repo/ui/components/button'

export function DashboardComposerChoice({
  busy = false,
  disabled = false,
  onChoose,
  children,
}: DashboardComposerChoiceProps) {
  return (
    <Button
      type="button"
      size="tiny"
      variant="outline"
      isLoading={busy}
      disabled={disabled}
      onClick={onChoose}
    >
      {children}
    </Button>
  )
}
