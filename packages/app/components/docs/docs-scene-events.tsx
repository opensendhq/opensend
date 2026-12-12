import { DashboardAutomationsTabs } from '@/components/dashboard/dashboard-automations-tabs'
import { DashboardEventSendFields } from '@/components/dashboard/dashboard-event-send-fields'
import { DocsSceneDialog } from '@/components/docs/docs-scene-dialog'
import { DocsSceneKeyAction } from '@/components/docs/docs-scene-key-action'
import { DocsScenePage } from '@/components/docs/docs-scene-page'
import { DocsSceneSubmit } from '@/components/docs/docs-scene-submit'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import {
  DASHBOARD_EVENTS_DATA_PLACEHOLDER,
  DASHBOARD_EVENTS_EMAIL_PLACEHOLDER,
  DASHBOARD_EVENTS_NAME_PLACEHOLDER,
  DASHBOARD_EVENTS_SEND_DESCRIPTION,
  DASHBOARD_EVENTS_SEND_FRAME,
  DASHBOARD_EVENTS_SEND_TITLE,
} from '@/constants/dashboard-events'
import {
  DASHBOARD_EVENTS_DESCRIPTION,
  DASHBOARD_EVENTS_SEARCH_LABEL,
  DASHBOARD_EVENTS_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-list-copy'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import { DOCS_SCENE_EVENT_COLUMNS, DOCS_SCENE_EVENT_ROWS } from '@/constants/docs-scene-samples'
import {
  DOCS_SCENE_MARKS,
  DOCS_SCENES,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import type { DocsSceneEventsProps } from '@/types/types/docs'
import { DataTable } from '@repo/ui/components/data-table'
import { useMemo } from 'react'

export function DocsSceneEvents({ scene, mark, step }: DocsSceneEventsProps) {
  const docsSceneEventColumns = useMemo(() => DOCS_SCENE_EVENT_COLUMNS(), [])
  const page = (
    <DocsScenePage
      screen={DASHBOARD_SCREENS.EVENTS}
      description={DASHBOARD_EVENTS_DESCRIPTION()}
      searchLabel={DASHBOARD_EVENTS_SEARCH_LABEL()}
      searchPlaceholder={DASHBOARD_EVENTS_SEARCH_PLACEHOLDER()}
      tabs={<DashboardAutomationsTabs value={DASHBOARD_SCREENS.EVENTS} />}
      action={
        <DocsSceneKeyAction
          id={DOCS_SCENE_MARKS.SEND_EVENT}
          screen={DASHBOARD_SCREENS.EVENTS}
          mark={mark}
          step={step}
        />
      }
    >
      <DataTable
        items={DOCS_SCENE_EVENT_ROWS}
        columns={docsSceneEventColumns}
        itemKey={(row) => row.id}
        empty={dashboardEmpty(DASHBOARD_SCREENS.EVENTS, false)}
      />
    </DocsScenePage>
  )

  if (scene === DOCS_SCENES.EVENTS) {
    return <DocsSceneWindow scene={scene}>{page}</DocsSceneWindow>
  }

  return (
    <DocsSceneWindow scene={scene}>
      <DocsSceneDialog
        frameTitle={DASHBOARD_EVENTS_SEND_FRAME()}
        title={DASHBOARD_EVENTS_SEND_TITLE()}
        description={DASHBOARD_EVENTS_SEND_DESCRIPTION()}
        page={page}
        actions={
          <DocsSceneSubmit
            id={DOCS_SCENE_MARKS.SEND_EVENT_SUBMIT}
            label={DASHBOARD_EVENTS_SEND_FRAME()}
            mark={mark}
            step={step}
          />
        }
      >
        <DocsWalkthroughMark
          id={DOCS_SCENE_MARKS.SEND_EVENT_FIELDS}
          mark={mark}
          step={step}
          className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
        >
          <DashboardEventSendFields
            name={DASHBOARD_EVENTS_NAME_PLACEHOLDER}
            email={DASHBOARD_EVENTS_EMAIL_PLACEHOLDER()}
            text={DASHBOARD_EVENTS_DATA_PLACEHOLDER}
            problem={null}
            known={[]}
            onName={() => undefined}
            onEmail={() => undefined}
            onText={() => undefined}
          />
        </DocsWalkthroughMark>
      </DocsSceneDialog>
    </DocsSceneWindow>
  )
}
