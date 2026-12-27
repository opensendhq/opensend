import {
  DASHBOARD_PROPERTIES_DESCRIPTION,
  DASHBOARD_PROPERTIES_SEARCH_LABEL,
  DASHBOARD_PROPERTIES_SEARCH_PLACEHOLDER,
  DASHBOARD_PROPERTIES_TITLE,
  DASHBOARD_PROPERTY_NEW,
  DASHBOARD_PROPERTY_NEW_DESCRIPTION,
  DASHBOARD_PROPERTY_NEW_SUBMIT,
  DASHBOARD_TOPIC_NEW,
  DASHBOARD_TOPIC_NEW_DESCRIPTION,
  DASHBOARD_TOPIC_NEW_SUBMIT,
  DASHBOARD_TOPICS_DESCRIPTION,
  DASHBOARD_TOPICS_SEARCH_LABEL,
  DASHBOARD_TOPICS_SEARCH_PLACEHOLDER,
  DASHBOARD_TOPICS_TITLE,
} from '@/constants/dashboard-list-copy'
import {
  SITE_AUDIENCES_PROPERTY_COLUMNS,
  SITE_AUDIENCES_PROPERTY_ROWS,
  SITE_AUDIENCES_TOPIC_COLUMNS,
  SITE_AUDIENCES_TOPIC_ROWS,
} from '@/constants/site-audiences'
import {
  DOCS_SCENE_MARKS,
  DOCS_SCENE_PROPERTY_VALUES,
  DOCS_SCENE_TOPIC_VALUES,
  DOCS_SCENES,
} from '@/constants/docs-scenes'
import { DASHBOARD_PROPERTY_FIELDS, dashboardTopicFields } from '@/constants/dashboard-people'
import { DashboardPeopleTabs } from '@/components/dashboard/dashboard-people-tabs'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsSceneCreate } from '@/components/docs/docs-scene-create'
import { DASHBOARD_ACTION_KEYS } from '@/constants/dashboard-actions'
import { DASHBOARD_PEOPLE_TABS } from '@/constants/dashboard-tabs'
import { DocsScenePage } from '@/components/docs/docs-scene-page'
import { ActionButton } from '@repo/ui/components/action-button'
import type { DocsScenePeopleProps } from '@/types/types/docs'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import { DataTable } from '@repo/ui/components/data-table'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { Plus } from '@phosphor-icons/react'
import { useMemo } from 'react'

export function DocsScenePeople({ scene, mark, step }: DocsScenePeopleProps) {
  const siteAudiencesTopicColumns = useMemo(() => SITE_AUDIENCES_TOPIC_COLUMNS(), [])
  const siteAudiencesPropertyColumns = useMemo(() => SITE_AUDIENCES_PROPERTY_COLUMNS(), [])
  const topics = scene === DOCS_SCENES.TOPICS || scene === DOCS_SCENES.TOPIC_NEW
  const empty = dashboardEmpty(DASHBOARD_SCREENS.AUDIENCES, false)
  const page = (
    <DocsScenePage
      screen={DASHBOARD_SCREENS.AUDIENCES}
      title={topics ? DASHBOARD_TOPICS_TITLE() : DASHBOARD_PROPERTIES_TITLE()}
      description={topics ? DASHBOARD_TOPICS_DESCRIPTION() : DASHBOARD_PROPERTIES_DESCRIPTION()}
      searchLabel={topics ? DASHBOARD_TOPICS_SEARCH_LABEL() : DASHBOARD_PROPERTIES_SEARCH_LABEL()}
      searchPlaceholder={
        topics ? DASHBOARD_TOPICS_SEARCH_PLACEHOLDER() : DASHBOARD_PROPERTIES_SEARCH_PLACEHOLDER()
      }
      tabs={
        <DashboardPeopleTabs
          value={topics ? DASHBOARD_PEOPLE_TABS.TOPICS : DASHBOARD_PEOPLE_TABS.PROPERTIES}
        />
      }
      action={
        <DocsWalkthroughMark
          id={topics ? DOCS_SCENE_MARKS.NEW_TOPIC : DOCS_SCENE_MARKS.NEW_PROPERTY}
          mark={mark}
          step={step}
        >
          <ActionButton size="sm" keys={DASHBOARD_ACTION_KEYS} bind={false}>
            <Plus />
            {topics ? DASHBOARD_TOPIC_NEW() : DASHBOARD_PROPERTY_NEW()}
          </ActionButton>
        </DocsWalkthroughMark>
      }
    >
      {topics ? (
        <DataTable
          items={SITE_AUDIENCES_TOPIC_ROWS()}
          columns={siteAudiencesTopicColumns}
          itemKey={(row) => row.id}
          empty={empty}
        />
      ) : (
        <DataTable
          items={SITE_AUDIENCES_PROPERTY_ROWS()}
          columns={siteAudiencesPropertyColumns}
          itemKey={(row) => row.id}
          empty={empty}
        />
      )}
    </DocsScenePage>
  )

  if (scene === DOCS_SCENES.TOPICS || scene === DOCS_SCENES.PROPERTIES) {
    return <DocsSceneWindow scene={scene}>{page}</DocsSceneWindow>
  }

  return (
    <DocsSceneCreate
      scene={scene}
      title={topics ? DASHBOARD_TOPIC_NEW() : DASHBOARD_PROPERTY_NEW()}
      description={
        topics ? DASHBOARD_TOPIC_NEW_DESCRIPTION() : DASHBOARD_PROPERTY_NEW_DESCRIPTION()
      }
      submitLabel={topics ? DASHBOARD_TOPIC_NEW_SUBMIT() : DASHBOARD_PROPERTY_NEW_SUBMIT()}
      fields={topics ? dashboardTopicFields() : DASHBOARD_PROPERTY_FIELDS()}
      values={topics ? DOCS_SCENE_TOPIC_VALUES : DOCS_SCENE_PROPERTY_VALUES}
      page={page}
      mark={mark}
      step={step}
    />
  )
}
