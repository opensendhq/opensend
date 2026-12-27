import {
  DASHBOARD_LOG_DESCRIPTION,
  DASHBOARD_LOG_EYEBROW,
  DASHBOARD_LOGS_DESCRIPTION,
  DASHBOARD_LOGS_SEARCH_LABEL,
  DASHBOARD_LOGS_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-logs'
import {
  DOCS_SCENE_FACT_COLUMNS,
  DOCS_SCENE_MARKS,
  DOCS_SCENE_PAGE_CLASS,
  DOCS_SCENES,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import { DOCS_SCENE_LOG_COLUMNS, DOCS_SCENE_LOG_ROWS } from '@/constants/docs-scene-samples'
import { DashboardLogReason } from '@/components/dashboard/dashboard-log-reason'
import { DashboardFactsCard } from '@/components/dashboard/dashboard-facts-card'
import { DashboardLogTitle } from '@/components/dashboard/dashboard-log-title'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { SITE_LOGS_KEY_SITE, SITE_LOGS_OPENED } from '@/constants/site-logs'
import { DASHBOARD_PAGE_STACK_CLASS } from '@/constants/dashboard-live'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsScenePage } from '@/components/docs/docs-scene-page'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import type { DocsSceneLogsProps } from '@/types/types/docs'
import { DataTable } from '@repo/ui/components/data-table'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { logDetailsOf } from '@/lib/dashboard-log-rows'
import { useMemo } from 'react'

export function DocsSceneLogs({ scene, mark, step }: DocsSceneLogsProps) {
  const docsSceneLogColumns = useMemo(() => DOCS_SCENE_LOG_COLUMNS(), [])
  if (scene === DOCS_SCENES.LOGS) {
    return (
      <DocsSceneWindow scene={scene}>
        <DocsScenePage
          screen={DASHBOARD_SCREENS.LOGS}
          description={DASHBOARD_LOGS_DESCRIPTION()}
          searchLabel={DASHBOARD_LOGS_SEARCH_LABEL()}
          searchPlaceholder={DASHBOARD_LOGS_SEARCH_PLACEHOLDER()}
        >
          <DocsWalkthroughMark
            id={DOCS_SCENE_MARKS.LOGS_LIST}
            mark={mark}
            step={step}
            className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
          >
            <DataTable
              items={DOCS_SCENE_LOG_ROWS()}
              columns={docsSceneLogColumns}
              itemKey={(row) => row.id}
              empty={dashboardEmpty(DASHBOARD_SCREENS.LOGS, false)}
            />
          </DocsWalkthroughMark>
        </DocsScenePage>
      </DocsSceneWindow>
    )
  }

  const log = SITE_LOGS_OPENED()

  return (
    <DocsSceneWindow scene={scene}>
      <ShellPage
        eyebrow={DASHBOARD_LOG_EYEBROW()}
        description={DASHBOARD_LOG_DESCRIPTION()}
        className={DOCS_SCENE_PAGE_CLASS}
        title={<DashboardLogTitle log={log} />}
      >
        <div className={DASHBOARD_PAGE_STACK_CLASS}>
          {log.error ? (
            <DocsWalkthroughMark
              id={DOCS_SCENE_MARKS.LOG_REASON}
              mark={mark}
              step={step}
              className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
            >
              <DashboardLogReason error={log.error} columns={DOCS_SCENE_FACT_COLUMNS} />
            </DocsWalkthroughMark>
          ) : null}
          <DashboardFactsCard
            items={logDetailsOf(log, SITE_LOGS_KEY_SITE)}
            columns={DOCS_SCENE_FACT_COLUMNS}
          />
        </div>
      </ShellPage>
    </DocsSceneWindow>
  )
}
