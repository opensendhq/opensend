import { DashboardApiKeyFields } from '@/components/dashboard/dashboard-api-key-fields'
import { DocsSceneApiKeysPage } from '@/components/docs/docs-scene-api-keys-page'
import { DocsSceneDialog } from '@/components/docs/docs-scene-dialog'
import { DocsSceneSecret } from '@/components/docs/docs-scene-secret'
import { DocsSceneSubmit } from '@/components/docs/docs-scene-submit'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import {
  DASHBOARD_ALL_DOMAINS_VALUE,
  DASHBOARD_DEFAULT_PERMISSION,
  DASHBOARD_SCREENS,
} from '@/constants/dashboard'
import {
  DASHBOARD_API_KEY_CREATE_DESCRIPTION,
  DASHBOARD_API_KEY_CREATE_SUBMIT,
  DASHBOARD_API_KEY_CREATE_TITLE,
  DASHBOARD_API_KEY_SHOWN_DESCRIPTION,
  DASHBOARD_API_KEY_SHOWN_NAME,
  DASHBOARD_API_KEY_SHOWN_NOTICE,
  DASHBOARD_API_KEY_SHOWN_TITLE,
} from '@/constants/dashboard-api-key-copy'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { DOCS_SCENE_TEST_KEY } from '@/constants/docs-scene-samples'
import {
  DOCS_SCENE_KEY_NAME,
  DOCS_SCENE_MARKS,
  DOCS_SCENE_TEST_KEY_NAME,
  DOCS_SCENES,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import { SITE_API_KEYS_TOKEN } from '@/constants/site-api-keys'
import type { DocsSceneApiKeysProps } from '@/types/types/docs'
import { DASHBOARD_MODES } from '@repo/api/constants/dashboard-sets'

export function DocsSceneApiKeys({ scene, mark, step }: DocsSceneApiKeysProps) {
  const page = <DocsSceneApiKeysPage mark={mark} step={step} />
  const test = scene === DOCS_SCENES.API_KEY_TEST || scene === DOCS_SCENES.API_KEY_TEST_SHOWN
  const shown = scene === DOCS_SCENES.API_KEY_SHOWN || scene === DOCS_SCENES.API_KEY_TEST_SHOWN

  if (scene === DOCS_SCENES.API_KEYS) return <DocsSceneWindow scene={scene}>{page}</DocsSceneWindow>

  if (shown) {
    return (
      <DocsSceneWindow scene={scene}>
        <DocsSceneSecret
          frameTitle={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.API_KEYS]?.()}
          title={DASHBOARD_API_KEY_SHOWN_TITLE()}
          description={DASHBOARD_API_KEY_SHOWN_DESCRIPTION()}
          name={DASHBOARD_API_KEY_SHOWN_NAME()}
          value={test ? DOCS_SCENE_TEST_KEY : SITE_API_KEYS_TOKEN}
          notice={DASHBOARD_API_KEY_SHOWN_NOTICE()}
          page={page}
          mark={mark}
          step={step}
        />
      </DocsSceneWindow>
    )
  }

  return (
    <DocsSceneWindow scene={scene}>
      <DocsSceneDialog
        frameTitle={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.API_KEYS]?.()}
        title={DASHBOARD_API_KEY_CREATE_TITLE()}
        description={DASHBOARD_API_KEY_CREATE_DESCRIPTION()}
        page={page}
        actions={
          <DocsSceneSubmit
            id={DOCS_SCENE_MARKS.CREATE_KEY_SUBMIT}
            label={DASHBOARD_API_KEY_CREATE_SUBMIT()}
            mark={mark}
            step={step}
          />
        }
      >
        <DocsWalkthroughMark
          id={DOCS_SCENE_MARKS.CREATE_KEY_FIELDS}
          mark={mark}
          step={step}
          className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
        >
          <DashboardApiKeyFields
            name={test ? DOCS_SCENE_TEST_KEY_NAME : DOCS_SCENE_KEY_NAME}
            onName={() => undefined}
            permission={test ? DASHBOARD_MODES.TEST : DASHBOARD_DEFAULT_PERMISSION}
            onPermission={() => undefined}
            domain={DASHBOARD_ALL_DOMAINS_VALUE}
            onDomain={() => undefined}
            domains={[]}
          />
        </DocsWalkthroughMark>
      </DocsSceneDialog>
    </DocsSceneWindow>
  )
}
