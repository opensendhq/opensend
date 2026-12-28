import type { DashboardComposerProps } from '@/types/interfaces/dashboard-composer'
import { DashboardLetterLossDialog } from '@/components/dashboard/dashboard-letter-loss-dialog'
import { DashboardDraftRemoveDialog } from '@/components/dashboard/dashboard-draft-remove-dialog'
import { DashboardComposerForm } from '@/components/dashboard/dashboard-composer-form'
import { useDashboardComposer } from '@/hooks/use-dashboard-composer'
import { useImperativeHandle } from 'react'

export function DashboardComposer({ ref, ...props }: DashboardComposerProps) {
  const composer = useDashboardComposer(props)
  const { leave, close, discard, resume, question } = composer

  useImperativeHandle(ref, () => ({ leave, close, discard, resume }))

  return (
    <>
      <DashboardComposerForm
        inbox={props.inbox}
        start={props.start}
        forwarded={props.forwarded}
        composer={composer}
      />
      <DashboardDraftRemoveDialog
        draftId={composer.discarding}
        onClose={composer.keepDraft}
        onRemoved={composer.finish}
      />
      <DashboardLetterLossDialog
        loss={question?.loss ?? null}
        onAnswer={(goes) => question?.answer(goes)}
      />
    </>
  )
}
