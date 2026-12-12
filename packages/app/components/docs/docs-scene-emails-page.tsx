import { DashboardEmailKindFilter } from '@/components/dashboard/dashboard-email-kind-filter'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DocsSceneKeyAction } from '@/components/docs/docs-scene-key-action'
import { DocsScenePage } from '@/components/docs/docs-scene-page'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_EMAIL_MODES, DASHBOARD_SCREENS } from '@/constants/dashboard'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import {
  DASHBOARD_EMAILS_DESCRIPTION,
  DASHBOARD_EMAILS_MODE_LABEL,
  DASHBOARD_EMAILS_SEARCH_LABEL,
  DASHBOARD_EMAILS_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-mail-copy'
import {
  DOCS_SCENE_EMAIL_COLUMNS,
  DOCS_SCENE_EMAIL_ROWS,
  DOCS_SCENE_SANDBOX_ROWS,
  DOCS_SCENE_TEST_EMAIL_ROWS,
} from '@/constants/docs-scene-samples'
import { DOCS_SCENE_MARKS, DOCS_WALKTHROUGH_BLOCK_MARK_CLASS } from '@/constants/docs-scenes'
import type { DocsSceneEmailsPageProps } from '@/types/interfaces/docs'
import { DASHBOARD_MODES } from '@repo/api/constants/dashboard-sets'
import { DataTable } from '@repo/ui/components/data-table'
import { useMemo } from 'react'

export function DocsSceneEmailsPage({ mode, mark, step }: DocsSceneEmailsPageProps) {
  const docsSceneEmailColumns = useMemo(() => DOCS_SCENE_EMAIL_COLUMNS(), [])
  const emailModes = useMemo(() => DASHBOARD_EMAIL_MODES(), [])
  const rows =
    mode === undefined
      ? DOCS_SCENE_EMAIL_ROWS
      : mode === DASHBOARD_MODES.TEST
        ? DOCS_SCENE_TEST_EMAIL_ROWS
        : DOCS_SCENE_SANDBOX_ROWS

  return (
    <DocsScenePage
      screen={DASHBOARD_SCREENS.EMAILS}
      description={DASHBOARD_EMAILS_DESCRIPTION()}
      searchLabel={DASHBOARD_EMAILS_SEARCH_LABEL()}
      searchPlaceholder={DASHBOARD_EMAILS_SEARCH_PLACEHOLDER()}
      action={
        <DocsSceneKeyAction
          id={DOCS_SCENE_MARKS.SEND_EMAIL}
          screen={DASHBOARD_SCREENS.EMAILS}
          mark={mark}
          step={step}
        />
      }
      toolbar={
        <>
          <DocsWalkthroughMark id={DOCS_SCENE_MARKS.EMAIL_KIND} mark={mark} step={step}>
            <DashboardEmailKindFilter value={DASHBOARD_SCREENS.EMAILS} />
          </DocsWalkthroughMark>
          {mode === undefined ? null : (
            <DocsWalkthroughMark id={DOCS_SCENE_MARKS.EMAIL_MODE} mark={mark} step={step}>
              <DashboardFilterSelect
                label={DASHBOARD_EMAILS_MODE_LABEL()}
                value={mode}
                onValueChange={() => undefined}
                options={emailModes}
              />
            </DocsWalkthroughMark>
          )}
        </>
      }
    >
      <DocsWalkthroughMark
        id={DOCS_SCENE_MARKS.EMAIL_LIST}
        mark={mark}
        step={step}
        className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
      >
        <DataTable
          items={rows}
          columns={docsSceneEmailColumns}
          itemKey={(row) => row.id}
          empty={dashboardEmpty(DASHBOARD_SCREENS.EMAILS, false)}
        />
      </DocsWalkthroughMark>
    </DocsScenePage>
  )
}
