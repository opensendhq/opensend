import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { DocsSceneKeyAction } from '@/components/docs/docs-scene-key-action'
import { DocsScenePage } from '@/components/docs/docs-scene-page'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import {
  DASHBOARD_API_KEYS_DESCRIPTION,
  DASHBOARD_API_KEYS_SEARCH_LABEL,
  DASHBOARD_API_KEYS_SEARCH_PLACEHOLDER,
  dashboardApiKeyActionsLabel,
} from '@/constants/dashboard-api-key-copy'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import {
  DOCS_SCENE_KEY_NAME,
  DOCS_SCENE_MARKS,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import { SITE_API_KEYS_LIST_COLUMNS, SITE_API_KEYS_ROWS } from '@/constants/site-api-keys'
import type { DashboardKey } from '@/types/interfaces/dashboard'
import type { DocsSceneApiKeysPageProps } from '@/types/types/docs'
import { DataTable } from '@repo/ui/components/data-table'

export function DocsSceneApiKeysPage({ mark, step }: DocsSceneApiKeysPageProps) {
  const rows = SITE_API_KEYS_ROWS().filter((row) => row.name !== DOCS_SCENE_KEY_NAME)

  return (
    <DocsScenePage
      screen={DASHBOARD_SCREENS.API_KEYS}
      description={DASHBOARD_API_KEYS_DESCRIPTION()}
      searchLabel={DASHBOARD_API_KEYS_SEARCH_LABEL()}
      searchPlaceholder={DASHBOARD_API_KEYS_SEARCH_PLACEHOLDER()}
      action={
        <DocsSceneKeyAction
          id={DOCS_SCENE_MARKS.CREATE_KEY}
          screen={DASHBOARD_SCREENS.API_KEYS}
          mark={mark}
          step={step}
        />
      }
    >
      <DocsWalkthroughMark
        id={DOCS_SCENE_MARKS.API_KEY_LIST}
        mark={mark}
        step={step}
        className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
      >
        <DataTable
          items={rows}
          columns={[
            ...SITE_API_KEYS_LIST_COLUMNS(),
            dashboardActionsColumn<DashboardKey>((row) => (
              <DashboardRowMenu label={dashboardApiKeyActionsLabel(row.name)} actions={[]} />
            )),
          ]}
          itemKey={(row) => row.id}
          empty={dashboardEmpty(DASHBOARD_SCREENS.API_KEYS, false)}
        />
      </DocsWalkthroughMark>
    </DocsScenePage>
  )
}
