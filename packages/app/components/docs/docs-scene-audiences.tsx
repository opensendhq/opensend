import { DashboardPeopleTabs } from '@/components/dashboard/dashboard-people-tabs'
import { DocsSceneKeyAction } from '@/components/docs/docs-scene-key-action'
import { DocsScenePage } from '@/components/docs/docs-scene-page'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import {
  DASHBOARD_AUDIENCES_DESCRIPTION,
  DASHBOARD_AUDIENCES_SEARCH_LABEL,
  DASHBOARD_AUDIENCES_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-list-copy'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import { DASHBOARD_PEOPLE_TABS } from '@/constants/dashboard-people'
import { DOCS_SCENE_AUDIENCE_COLUMNS } from '@/constants/docs-scene-samples'
import { DOCS_SCENE_MARKS } from '@/constants/docs-scenes'
import { SITE_AUDIENCES_AUDIENCE_ROWS } from '@/constants/site-audiences'
import type { DocsSceneAudiencesProps } from '@/types/types/docs'
import { DataTable } from '@repo/ui/components/data-table'
import { useMemo } from 'react'

export function DocsSceneAudiences({ scene, mark, step }: DocsSceneAudiencesProps) {
  const docsSceneAudienceColumns = useMemo(() => DOCS_SCENE_AUDIENCE_COLUMNS(), [])
  return (
    <DocsSceneWindow scene={scene}>
      <DocsScenePage
        screen={DASHBOARD_SCREENS.AUDIENCES}
        description={DASHBOARD_AUDIENCES_DESCRIPTION()}
        searchLabel={DASHBOARD_AUDIENCES_SEARCH_LABEL()}
        searchPlaceholder={DASHBOARD_AUDIENCES_SEARCH_PLACEHOLDER()}
        tabs={<DashboardPeopleTabs value={DASHBOARD_PEOPLE_TABS.AUDIENCES} />}
        action={
          <DocsSceneKeyAction
            id={DOCS_SCENE_MARKS.NEW_AUDIENCE}
            screen={DASHBOARD_SCREENS.AUDIENCES}
            mark={mark}
            step={step}
          />
        }
      >
        <DataTable
          items={SITE_AUDIENCES_AUDIENCE_ROWS}
          columns={docsSceneAudienceColumns}
          itemKey={(row) => row.id}
          empty={dashboardEmpty(DASHBOARD_SCREENS.AUDIENCES, false)}
        />
      </DocsScenePage>
    </DocsSceneWindow>
  )
}
