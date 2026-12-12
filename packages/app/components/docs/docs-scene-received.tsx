import { DashboardEmailKindFilter } from '@/components/dashboard/dashboard-email-kind-filter'
import { DocsScenePage } from '@/components/docs/docs-scene-page'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import {
  DASHBOARD_RECEIVED_DESCRIPTION,
  DASHBOARD_RECEIVED_SEARCH_LABEL,
  DASHBOARD_RECEIVED_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-mail-copy'
import {
  DOCS_SCENE_RECEIVED_COLUMNS,
  DOCS_SCENE_RECEIVED_ROWS,
} from '@/constants/docs-scene-samples'
import { DOCS_SCENE_MARKS, DOCS_WALKTHROUGH_BLOCK_MARK_CLASS } from '@/constants/docs-scenes'
import type { DocsSceneReceivedProps } from '@/types/types/docs'
import { DataTable } from '@repo/ui/components/data-table'
import { useMemo } from 'react'

export function DocsSceneReceived({ scene, mark, step }: DocsSceneReceivedProps) {
  const docsSceneReceivedColumns = useMemo(() => DOCS_SCENE_RECEIVED_COLUMNS(), [])
  return (
    <DocsSceneWindow scene={scene}>
      <DocsScenePage
        screen={DASHBOARD_SCREENS.RECEIVED}
        description={DASHBOARD_RECEIVED_DESCRIPTION()}
        searchLabel={DASHBOARD_RECEIVED_SEARCH_LABEL()}
        searchPlaceholder={DASHBOARD_RECEIVED_SEARCH_PLACEHOLDER()}
        toolbar={<DashboardEmailKindFilter value={DASHBOARD_SCREENS.RECEIVED} />}
      >
        <DocsWalkthroughMark
          id={DOCS_SCENE_MARKS.RECEIVED_LIST}
          mark={mark}
          step={step}
          className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
        >
          <DataTable
            items={DOCS_SCENE_RECEIVED_ROWS()}
            columns={docsSceneReceivedColumns}
            itemKey={(row) => row.id}
            empty={dashboardEmpty(DASHBOARD_SCREENS.RECEIVED, false)}
          />
        </DocsWalkthroughMark>
      </DocsScenePage>
    </DocsSceneWindow>
  )
}
