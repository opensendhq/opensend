import { DocsSceneKeyAction } from '@/components/docs/docs-scene-key-action'
import { DocsScenePage } from '@/components/docs/docs-scene-page'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import {
  DASHBOARD_BROADCASTS_DESCRIPTION,
  DASHBOARD_BROADCASTS_SEARCH_LABEL,
  DASHBOARD_BROADCASTS_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-list-copy'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import {
  DOCS_SCENE_BROADCAST_COLUMNS,
  DOCS_SCENE_BROADCAST_ROWS,
} from '@/constants/docs-scene-samples'
import { DOCS_SCENE_MARKS } from '@/constants/docs-scenes'
import type { DocsSceneBroadcastsProps } from '@/types/types/docs'
import { DataTable } from '@repo/ui/components/data-table'
import { useMemo } from 'react'

export function DocsSceneBroadcasts({ scene, mark, step }: DocsSceneBroadcastsProps) {
  const docsSceneBroadcastColumns = useMemo(() => DOCS_SCENE_BROADCAST_COLUMNS(), [])
  return (
    <DocsSceneWindow scene={scene}>
      <DocsScenePage
        screen={DASHBOARD_SCREENS.BROADCASTS}
        description={DASHBOARD_BROADCASTS_DESCRIPTION()}
        searchLabel={DASHBOARD_BROADCASTS_SEARCH_LABEL()}
        searchPlaceholder={DASHBOARD_BROADCASTS_SEARCH_PLACEHOLDER()}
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
          columns={docsSceneBroadcastColumns}
          itemKey={(row) => row.id}
          empty={dashboardEmpty(DASHBOARD_SCREENS.BROADCASTS, false)}
        />
      </DocsScenePage>
    </DocsSceneWindow>
  )
}
