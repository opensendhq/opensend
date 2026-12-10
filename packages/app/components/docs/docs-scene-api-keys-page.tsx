import { DocsSceneKeyAction } from '@/components/docs/docs-scene-key-action'
import { DocsScenePage } from '@/components/docs/docs-scene-page'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import {
  DASHBOARD_API_KEYS_DESCRIPTION,
  DASHBOARD_API_KEYS_SEARCH_LABEL,
  DASHBOARD_API_KEYS_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-api-key-copy'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import { DOCS_SCENE_KEY_NAME, DOCS_SCENE_MARKS } from '@/constants/docs-scenes'
import { SITE_API_KEYS_LIST_COLUMNS, SITE_API_KEYS_ROWS } from '@/constants/site-api-keys'
import type { DocsSceneApiKeysPageProps } from '@/types/types/docs'
import { DataTable } from '@repo/ui/components/data-table'

export function DocsSceneApiKeysPage({ mark, step }: DocsSceneApiKeysPageProps) {
  const rows = SITE_API_KEYS_ROWS().filter((row) => row.name !== DOCS_SCENE_KEY_NAME)

  return (
    <DocsScenePage
      screen={DASHBOARD_SCREENS.API_KEYS}
      description={DASHBOARD_API_KEYS_DESCRIPTION}
      searchLabel={DASHBOARD_API_KEYS_SEARCH_LABEL}
      searchPlaceholder={DASHBOARD_API_KEYS_SEARCH_PLACEHOLDER}
      action={
        <DocsSceneKeyAction
          id={DOCS_SCENE_MARKS.CREATE_KEY}
          screen={DASHBOARD_SCREENS.API_KEYS}
          mark={mark}
          step={step}
        />
      }
    >
      <DataTable
        items={rows}
        columns={SITE_API_KEYS_LIST_COLUMNS}
        itemKey={(row) => row.id}
        empty={dashboardEmpty(DASHBOARD_SCREENS.API_KEYS, false)}
      />
    </DocsScenePage>
  )
}
