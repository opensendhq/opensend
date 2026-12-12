import { DashboardCreateFields } from '@/components/dashboard/dashboard-create-fields'
import { DocsSceneDialog } from '@/components/docs/docs-scene-dialog'
import { DocsSceneSubmit } from '@/components/docs/docs-scene-submit'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DOCS_SCENE_MARKS, DOCS_WALKTHROUGH_BLOCK_MARK_CLASS } from '@/constants/docs-scenes'
import { createFieldValue } from '@/lib/dashboard-create'
import type { DocsSceneCreateProps } from '@/types/interfaces/docs'

export function DocsSceneCreate({
  scene,
  title,
  description,
  submitLabel,
  fields,
  values,
  page,
  moreOpen,
  fieldMark,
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
            valueOf={(field) => createFieldValue(field, values)}
            filesOf={() => []}
            onChange={() => undefined}
            onFiles={() => undefined}
            moreOpen={moreOpen}
            wrapField={(field, row) =>
              fieldMark && field.demo === fieldMark ? (
                <DocsWalkthroughMark
                  id={fieldMark}
                  mark={mark}
                  step={step}
                  className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
                >
                  {row}
                </DocsWalkthroughMark>
              ) : (
                row
              )
            }
          />
        </DocsWalkthroughMark>
      </DocsSceneDialog>
    </DocsSceneWindow>
  )
}
