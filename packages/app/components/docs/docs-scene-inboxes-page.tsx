import { DocsSceneKeyAction } from '@/components/docs/docs-scene-key-action'
import { DocsScenePage } from '@/components/docs/docs-scene-page'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { DASHBOARD_INBOXES_DESCRIPTION } from '@/constants/dashboard-inbox-copy'
import { DASHBOARD_INBOX_COLUMNS } from '@/constants/dashboard-inbox-lists'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import { DOCS_SCENE_MARKS } from '@/constants/docs-scenes'
import { SITE_INBOXES_ROWS } from '@/constants/site-inboxes-mail'
import type { DocsSceneInboxesPageProps } from '@/types/types/docs'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { useMemo } from 'react'

export function DocsSceneInboxesPage({ mark, step }: DocsSceneInboxesPageProps) {
  const inboxColumns = useMemo(() => DASHBOARD_INBOX_COLUMNS(), [])
  return (
    <DocsScenePage
      screen={DASHBOARD_SCREENS.INBOXES}
      description={DASHBOARD_INBOXES_DESCRIPTION()}
      searchLabel={m['dashboard.inboxes.search']()}
      searchPlaceholder={m['dashboard.inboxes.searchPlaceholder']()}
      action={
        <DocsSceneKeyAction
          id={DOCS_SCENE_MARKS.NEW_INBOX}
          screen={DASHBOARD_SCREENS.INBOXES}
          mark={mark}
          step={step}
        />
      }
    >
      <DataTable
        items={SITE_INBOXES_ROWS()}
        columns={inboxColumns}
        itemKey={(row) => row.id}
        empty={dashboardEmpty(DASHBOARD_SCREENS.INBOXES, false)}
      />
    </DocsScenePage>
  )
}
