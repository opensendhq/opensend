import { DashboardInboxFields } from '@/components/dashboard/dashboard-inbox-fields'
import { DocsSceneDialog } from '@/components/docs/docs-scene-dialog'
import { DocsSceneInboxesPage } from '@/components/docs/docs-scene-inboxes-page'
import { DocsSceneSubmit } from '@/components/docs/docs-scene-submit'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import {
  DOCS_SCENE_MARKS,
  DOCS_SCENES,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import { SITE_INBOXES_DOMAIN, SITE_INBOXES_VALUES } from '@/constants/site-inboxes-mail'
import type { DocsSceneInboxesProps } from '@/types/types/docs'
import { m } from '@repo/messages/paraglide/messages'

export function DocsSceneInboxes({ scene, mark, step }: DocsSceneInboxesProps) {
  const page = <DocsSceneInboxesPage mark={mark} step={step} />

  if (scene === DOCS_SCENES.INBOXES) {
    return <DocsSceneWindow scene={scene}>{page}</DocsSceneWindow>
  }

  return (
    <DocsSceneWindow scene={scene}>
      <DocsSceneDialog
        frameTitle={m['dashboard.inboxes.newInbox']()}
        title={m['dashboard.inboxes.newInbox']()}
        description={m['dashboard.inboxes.newInboxLine']()}
        page={page}
        actions={
          <DocsSceneSubmit
            id={DOCS_SCENE_MARKS.CREATE_SUBMIT}
            label={m['dashboard.inboxes.createInbox']()}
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
          <DashboardInboxFields
            values={SITE_INBOXES_VALUES}
            domains={[SITE_INBOXES_DOMAIN]}
            onChange={() => undefined}
          />
        </DocsWalkthroughMark>
      </DocsSceneDialog>
    </DocsSceneWindow>
  )
}
