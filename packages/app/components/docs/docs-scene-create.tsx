import { DashboardCreateFields } from '@/components/dashboard/dashboard-create-fields'
import { DocsSceneDialog } from '@/components/docs/docs-scene-dialog'
import { DocsSceneSubmit } from '@/components/docs/docs-scene-submit'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DOCS_SCENE_MARKS, DOCS_WALKTHROUGH_BLOCK_MARK_CLASS } from '@/constants/docs-scenes'
import type { DocsSceneCreateProps } from '@/types/interfaces/docs'

export function DocsSceneCreate({
  scene,
  title,
  description,
  submitLabel,
  fields,
  values,
  page,
  mark,
  step,
}: DocsSceneCreateProps) {
  return (
    <DocsSceneWindow scene={scene}>
      <DocsSceneDialog
        frameTitle={title}
        title={title}
        description={description}
        page={page}
        actions={
          <DocsSceneSubmit
            id={DOCS_SCENE_MARKS.CREATE_SUBMIT}
            label={submitLabel}
            mark={mark}
            step={step}
          />
        }
      >
        <DocsWalkthroughMark
          id={DOCS_SCENE_MARKS.CREATE_FIELDS}
          mark={mark}
          step={step}
          className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
        >
          <DashboardCreateFields
            fields={fields}
            valueOf={(field) => values[field.id] ?? field.initial ?? field.options?.[0]?.value ?? ''}
            filesOf={() => []}
            onChange={() => undefined}
            onFiles={() => undefined}
          />
        </DocsWalkthroughMark>
      </DocsSceneDialog>
    </DocsSceneWindow>
  )
}
