import { DocsSceneCreate } from '@/components/docs/docs-scene-create'
import { DocsSceneKeyAction } from '@/components/docs/docs-scene-key-action'
import { DocsScenePage } from '@/components/docs/docs-scene-page'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import {
  DASHBOARD_BROADCAST_NEW_DESCRIPTION,
  DASHBOARD_BROADCAST_NEW_SUBMIT,
  DASHBOARD_BROADCAST_NEW_TITLE,
  DASHBOARD_BROADCASTS_DESCRIPTION,
  DASHBOARD_BROADCASTS_SEARCH_LABEL,
  DASHBOARD_BROADCASTS_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-list-copy'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import {
  DOCS_SCENE_BROADCAST_COLUMNS,
  DOCS_SCENE_BROADCAST_FIELDS,
  DOCS_SCENE_BROADCAST_ROWS,
  DOCS_SCENE_BROADCAST_VALUES,
} from '@/constants/docs-scene-samples'
import { DOCS_SCENE_MARKS } from '@/constants/docs-scenes'
import type { DocsSceneBroadcastsProps } from '@/types/types/docs'
import { DataTable } from '@repo/ui/components/data-table'

export function DocsSceneBroadcasts({ scene, mark, step }: DocsSceneBroadcastsProps) {
  return (
    <DocsSceneCreate
      scene={scene}
      title={DASHBOARD_BROADCAST_NEW_TITLE}
      description={DASHBOARD_BROADCAST_NEW_DESCRIPTION}
      submitLabel={DASHBOARD_BROADCAST_NEW_SUBMIT}
      fields={DOCS_SCENE_BROADCAST_FIELDS}
      values={DOCS_SCENE_BROADCAST_VALUES}
      mark={mark}
      step={step}
      page={
        <DocsScenePage
          screen={DASHBOARD_SCREENS.BROADCASTS}
          description={DASHBOARD_BROADCASTS_DESCRIPTION}
          searchLabel={DASHBOARD_BROADCASTS_SEARCH_LABEL}
          searchPlaceholder={DASHBOARD_BROADCASTS_SEARCH_PLACEHOLDER}
          action={
            <DocsSceneKeyAction
              id={DOCS_SCENE_MARKS.NEW_BROADCAST}
              screen={DASHBOARD_SCREENS.BROADCASTS}
              mark={mark}
              step={step}
            />
          }
        >
          <DataTable
            items={DOCS_SCENE_BROADCAST_ROWS()}
            columns={DOCS_SCENE_BROADCAST_COLUMNS}
            itemKey={(row) => row.id}
            empty={dashboardEmpty(DASHBOARD_SCREENS.BROADCASTS, false)}
          />
        </DocsScenePage>
      }
    />
  )
}
