import type { DashboardLetterLossDialogProps } from '@/types/interfaces/dashboard-letter'
import { ConfirmDestructive } from '@repo/ui/components/confirm-destructive'
import { DASHBOARD_LETTER_LOSS_COPY } from '@/constants/dashboard-letter'
import { useRetained } from '@repo/ui/hooks/use-retained'

export function DashboardLetterLossDialog({ loss, onAnswer }: DashboardLetterLossDialogProps) {
  const shown = useRetained(loss)
  const copy = shown && DASHBOARD_LETTER_LOSS_COPY[shown]

  if (!copy) return null

  return (
    <ConfirmDestructive
      open={loss !== null}
      onOpenChange={(open) => {
        if (!open) onAnswer(false)
      }}
      frameTitle={copy.frame()}
      title={copy.title()}
      description={copy.description()}
      actionLabel={copy.action()}
      cancelLabel={copy.cancel()}
      actionDemo="lose-text"
      onConfirm={() => onAnswer(true)}
    />
  )
}
