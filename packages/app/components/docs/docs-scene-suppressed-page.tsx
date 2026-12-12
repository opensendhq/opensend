import { DashboardEmailKindFilter } from '@/components/dashboard/dashboard-email-kind-filter'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { DocsSceneKeyAction } from '@/components/docs/docs-scene-key-action'
import { DocsScenePage } from '@/components/docs/docs-scene-page'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import {
  DASHBOARD_SUPPRESSED_DESCRIPTION,
  DASHBOARD_SUPPRESSED_SEARCH_LABEL,
  DASHBOARD_SUPPRESSED_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-mail-copy'
import { docsSceneSuppressedRows } from '@/constants/docs-scene-samples'
import { DOCS_SCENE_MARKS, DOCS_WALKTHROUGH_BLOCK_MARK_CLASS } from '@/constants/docs-scenes'
import { SITE_SUPPRESSIONS_COLUMNS } from '@/constants/site-suppressions'
import type { DocsSceneSuppressedPageProps } from '@/types/interfaces/docs'
import type { DashboardSuppressed } from '@/types/interfaces/dashboard-lists'
import { DataTable } from '@repo/ui/components/data-table'

export function DocsSceneSuppressedPage({ added, mark, step }: DocsSceneSuppressedPageProps) {
  return (
    <DocsScenePage
      screen={DASHBOARD_SCREENS.SUPPRESSED}
      description={DASHBOARD_SUPPRESSED_DESCRIPTION()}
      searchLabel={DASHBOARD_SUPPRESSED_SEARCH_LABEL()}
      searchPlaceholder={DASHBOARD_SUPPRESSED_SEARCH_PLACEHOLDER()}
      action={
        <DocsSceneKeyAction
          id={DOCS_SCENE_MARKS.SUPPRESS_ADDRESS}
          screen={DASHBOARD_SCREENS.SUPPRESSED}
          mark={mark}
          step={step}
        />
      }
      toolbar={<DashboardEmailKindFilter value={DASHBOARD_SCREENS.SUPPRESSED} />}
    >
      <DocsWalkthroughMark
        id={DOCS_SCENE_MARKS.SUPPRESSED_LIST}
        mark={mark}
        step={step}
        className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
      >
        <DataTable
          items={docsSceneSuppressedRows(added)}
          columns={[
            ...SITE_SUPPRESSIONS_COLUMNS(),
            dashboardActionsColumn<DashboardSuppressed>((row) =>
              row.removable ? <DashboardRowMenu label={row.email} actions={[]} /> : null,
            ),
          ]}
          itemKey={(row) => row.id}
          empty={dashboardEmpty(DASHBOARD_SCREENS.SUPPRESSED, false)}
        />
      </DocsWalkthroughMark>
    </DocsScenePage>
  )
}
