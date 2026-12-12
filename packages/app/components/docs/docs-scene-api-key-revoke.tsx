import { DocsSceneApiKeysPage } from '@/components/docs/docs-scene-api-keys-page'
import { DocsSceneDialog } from '@/components/docs/docs-scene-dialog'
import { DocsSceneSubmit } from '@/components/docs/docs-scene-submit'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import {
  DASHBOARD_API_KEY_REVOKE_ACTION,
  DASHBOARD_API_KEY_REVOKE_DESCRIPTION,
  DASHBOARD_API_KEY_UNNAMED,
  dashboardApiKeyRevokeTitle,
} from '@/constants/dashboard-api-key-copy'
import { docsSceneRevokedKey } from '@/constants/docs-scene-samples'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import type { DocsSceneApiKeyRevokeProps } from '@/types/types/docs'
import { m } from '@repo/messages/paraglide/messages'

export function DocsSceneApiKeyRevoke({ scene, mark, step }: DocsSceneApiKeyRevokeProps) {
  const page = <DocsSceneApiKeysPage mark={mark} step={step} />

  if (scene === DOCS_SCENES.API_KEY_LIST) return <DocsSceneWindow scene={scene}>{page}</DocsSceneWindow>

  return (
    <DocsSceneWindow scene={scene}>
      <DocsSceneDialog
        frameTitle={m['app.confirmDestructive.frameTitle']()}
        title={dashboardApiKeyRevokeTitle(docsSceneRevokedKey()?.name ?? DASHBOARD_API_KEY_UNNAMED())}
        description={DASHBOARD_API_KEY_REVOKE_DESCRIPTION()}
        page={page}
        actions={
          <DocsSceneSubmit
            id={DOCS_SCENE_MARKS.REVOKE_KEY}
            label={DASHBOARD_API_KEY_REVOKE_ACTION()}
            cancel={m['common.actions.cancel']()}
            destructive
            mark={mark}
            step={step}
          />
        }
      />
    </DocsSceneWindow>
  )
}
