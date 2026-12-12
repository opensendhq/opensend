import { DashboardAutomationsTabs } from '@/components/dashboard/dashboard-automations-tabs'
import { DocsSceneCreate } from '@/components/docs/docs-scene-create'
import { DocsSceneKeyAction } from '@/components/docs/docs-scene-key-action'
import { DocsScenePage } from '@/components/docs/docs-scene-page'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { DASHBOARD_AUTOMATIONS_FIELDS } from '@/constants/dashboard-automations'
import {
  DASHBOARD_AUTOMATION_NEW_DESCRIPTION,
  DASHBOARD_AUTOMATION_NEW_SUBMIT,
  DASHBOARD_AUTOMATION_NEW_TITLE,
  DASHBOARD_AUTOMATIONS_DESCRIPTION,
  DASHBOARD_AUTOMATIONS_SEARCH_LABEL,
  DASHBOARD_AUTOMATIONS_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-list-copy'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import {
  DOCS_SCENE_AUTOMATION_COLUMNS,
  DOCS_SCENE_AUTOMATION_ROWS,
  DOCS_SCENE_AUTOMATION_VALUES,
} from '@/constants/docs-scene-samples'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import type { DocsSceneAutomationsProps } from '@/types/types/docs'
import { DataTable } from '@repo/ui/components/data-table'
import { useMemo } from 'react'

export function DocsSceneAutomations({ scene, mark, step }: DocsSceneAutomationsProps) {
  const docsSceneAutomationColumns = useMemo(() => DOCS_SCENE_AUTOMATION_COLUMNS(), [])
  const automationsFields = useMemo(() => DASHBOARD_AUTOMATIONS_FIELDS(), [])
  const page = (
    <DocsScenePage
      screen={DASHBOARD_SCREENS.AUTOMATIONS}
      description={DASHBOARD_AUTOMATIONS_DESCRIPTION()}
      searchLabel={DASHBOARD_AUTOMATIONS_SEARCH_LABEL()}
      searchPlaceholder={DASHBOARD_AUTOMATIONS_SEARCH_PLACEHOLDER()}
      tabs={<DashboardAutomationsTabs value={DASHBOARD_SCREENS.AUTOMATIONS} />}
      action={
        <DocsSceneKeyAction
          id={DOCS_SCENE_MARKS.CREATE_AUTOMATION}
          screen={DASHBOARD_SCREENS.AUTOMATIONS}
          mark={mark}
          step={step}
        />
      }
    >
      <DataTable
        items={DOCS_SCENE_AUTOMATION_ROWS}
        columns={docsSceneAutomationColumns}
        itemKey={(row) => row.id}
        empty={dashboardEmpty(DASHBOARD_SCREENS.AUTOMATIONS, false)}
      />
    </DocsScenePage>
  )

  if (scene === DOCS_SCENES.AUTOMATIONS) {
    return <DocsSceneWindow scene={scene}>{page}</DocsSceneWindow>
  }

  return (
    <DocsSceneCreate
      scene={scene}
      title={DASHBOARD_AUTOMATION_NEW_TITLE()}
      description={DASHBOARD_AUTOMATION_NEW_DESCRIPTION()}
      submitLabel={DASHBOARD_AUTOMATION_NEW_SUBMIT()}
      fields={automationsFields}
      values={DOCS_SCENE_AUTOMATION_VALUES}
      page={page}
      mark={mark}
      step={step}
    />
  )
}
