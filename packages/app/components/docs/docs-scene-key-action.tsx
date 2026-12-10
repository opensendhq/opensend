import { DashboardKeyAction } from '@/components/dashboard/dashboard-key-action'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import type { DocsSceneKeyActionProps } from '@/types/interfaces/docs'

export function DocsSceneKeyAction({ id, screen, mark, step }: DocsSceneKeyActionProps) {
  return (
    <DocsWalkthroughMark id={id} mark={mark} step={step}>
      <DashboardKeyAction screen={screen} bind={false} />
    </DocsWalkthroughMark>
  )
}
