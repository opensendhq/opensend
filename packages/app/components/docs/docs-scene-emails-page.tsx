import { DashboardEmailKindFilter } from '@/components/dashboard/dashboard-email-kind-filter'
import { DocsSceneKeyAction } from '@/components/docs/docs-scene-key-action'
import { DocsScenePage } from '@/components/docs/docs-scene-page'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import {
  DASHBOARD_EMAILS_DESCRIPTION,
  DASHBOARD_EMAILS_SEARCH_LABEL,
  DASHBOARD_EMAILS_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-mail-copy'
import { DOCS_SCENE_EMAIL_COLUMNS, DOCS_SCENE_EMAIL_ROWS } from '@/constants/docs-scene-samples'
import { DOCS_SCENE_MARKS } from '@/constants/docs-scenes'
import type { DocsSceneEmailsPageProps } from '@/types/types/docs'
import { DataTable } from '@repo/ui/components/data-table'

export function DocsSceneEmailsPage({ mark, step }: DocsSceneEmailsPageProps) {
  return (
    <DocsScenePage
      screen={DASHBOARD_SCREENS.EMAILS}
      description={DASHBOARD_EMAILS_DESCRIPTION}
      searchLabel={DASHBOARD_EMAILS_SEARCH_LABEL}
      searchPlaceholder={DASHBOARD_EMAILS_SEARCH_PLACEHOLDER}
      action={
        <DocsSceneKeyAction
          id={DOCS_SCENE_MARKS.SEND_EMAIL}
          screen={DASHBOARD_SCREENS.EMAILS}
          mark={mark}
          step={step}
        />
      }
      toolbar={
        <DocsWalkthroughMark id={DOCS_SCENE_MARKS.EMAIL_KIND} mark={mark} step={step}>
          <DashboardEmailKindFilter value={DASHBOARD_SCREENS.EMAILS} />
        </DocsWalkthroughMark>
      }
    >
      <DataTable
        items={DOCS_SCENE_EMAIL_ROWS}
        columns={DOCS_SCENE_EMAIL_COLUMNS}
        itemKey={(row) => row.id}
        empty={dashboardEmpty(DASHBOARD_SCREENS.EMAILS, false)}
      />
    </DocsScenePage>
  )
}
