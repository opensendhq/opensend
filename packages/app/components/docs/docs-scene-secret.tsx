import { DocsSceneDialog } from '@/components/docs/docs-scene-dialog'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_SECRET_DONE } from '@/constants/dashboard-live'
import { DOCS_SCENE_MARKS, DOCS_WALKTHROUGH_BLOCK_MARK_CLASS } from '@/constants/docs-scenes'
import type { DocsSceneSecretProps } from '@/types/interfaces/docs'
import { Info } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { CopyField } from '@repo/ui/components/copy-field'
import { Notice } from '@repo/ui/components/notice'

export function DocsSceneSecret({
  frameTitle,
  title,
  description,
  name,
  value,
  notice,
  page,
  mark,
  step,
}: DocsSceneSecretProps) {
  return (
    <DocsSceneDialog
      frameTitle={frameTitle}
      title={title}
      description={description}
      page={page}
      actions={
        <Button type="button" defaultAction>
          {DASHBOARD_SECRET_DONE()}
        </Button>
      }
    >
      <div className="grid gap-3">
        <DocsWalkthroughMark
          id={DOCS_SCENE_MARKS.COPY_SECRET}
          mark={mark}
          step={step}
          className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
        >
          <CopyField name={name} value={value} reveal={false} />
        </DocsWalkthroughMark>
        <Notice tone="warn" icon={Info}>
          {notice}
        </Notice>
      </div>
    </DocsSceneDialog>
  )
}
