import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_CREATE_CANCEL } from '@/constants/dashboard-lists'
import type { DocsSceneSubmitProps } from '@/types/interfaces/docs'
import { Button } from '@repo/ui/components/button'

export function DocsSceneSubmit({ id, label, mark, step }: DocsSceneSubmitProps) {
  return (
    <>
      <Button type="button" variant="ghost">
        {DASHBOARD_CREATE_CANCEL}
      </Button>
      <DocsWalkthroughMark id={id} mark={mark} step={step}>
        <Button type="button" defaultAction>
          {label}
        </Button>
      </DocsWalkthroughMark>
    </>
  )
}
