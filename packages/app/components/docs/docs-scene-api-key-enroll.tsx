import { DashboardApiKeyEnrollFields } from '@/components/dashboard/dashboard-api-key-enroll-fields'
import { DocsSceneApiKeysPage } from '@/components/docs/docs-scene-api-keys-page'
import { DocsSceneDialog } from '@/components/docs/docs-scene-dialog'
import { DocsSceneSubmit } from '@/components/docs/docs-scene-submit'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import {
  DASHBOARD_API_KEY_ENROLL_DESCRIPTION,
  DASHBOARD_API_KEY_ENROLL_FRAME,
  DASHBOARD_API_KEY_ENROLL_SUBMIT,
  DASHBOARD_API_KEY_ENROLL_TITLE,
} from '@/constants/dashboard-api-key-copy'
import {
  DOCS_SCENE_MARKS,
  DOCS_SCENE_RESEND_KEY,
  DOCS_SCENE_RESEND_KEY_NAME,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import type { DocsSceneApiKeyEnrollProps } from '@/types/types/docs'

export function DocsSceneApiKeyEnroll({ scene, mark, step }: DocsSceneApiKeyEnrollProps) {
  return (
    <DocsSceneWindow scene={scene}>
      <DocsSceneDialog
        frameTitle={DASHBOARD_API_KEY_ENROLL_FRAME()}
        title={DASHBOARD_API_KEY_ENROLL_TITLE()}
        description={DASHBOARD_API_KEY_ENROLL_DESCRIPTION()}
        page={<DocsSceneApiKeysPage mark={mark} step={step} />}
        actions={
          <DocsSceneSubmit
            id={DOCS_SCENE_MARKS.ENROLL_KEY_SUBMIT}
            label={DASHBOARD_API_KEY_ENROLL_SUBMIT()}
            mark={mark}
            step={step}
          />
        }
      >
        <DocsWalkthroughMark
          id={DOCS_SCENE_MARKS.ENROLL_KEY_FIELDS}
          mark={mark}
          step={step}
          className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
        >
          <DashboardApiKeyEnrollFields
            name={DOCS_SCENE_RESEND_KEY_NAME}
            token={DOCS_SCENE_RESEND_KEY}
            problem=""
            onName={() => undefined}
            onToken={() => undefined}
          />
        </DocsWalkthroughMark>
      </DocsSceneDialog>
    </DocsSceneWindow>
  )
}
