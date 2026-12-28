import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DashboardInboxTitle } from '@/components/dashboard/dashboard-inbox-title'
import { DocsScenePage } from '@/components/docs/docs-scene-page'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { DASHBOARD_ACTION_KEYS } from '@/constants/dashboard-actions'
import { dashboardInboxTabItems } from '@/constants/dashboard-inbox-tabs'
import { DASHBOARD_INBOX_TABS } from '@/constants/dashboard-tabs'
import { DASHBOARD_FOLDER_LOOKS } from '@/constants/dashboard-thread-copy'
import { DASHBOARD_THREAD_COLUMNS, dashboardThreadsEmpty } from '@/constants/dashboard-thread-lists'
import { DOCS_SCENE_MARKS, DOCS_WALKTHROUGH_BLOCK_MARK_CLASS } from '@/constants/docs-scenes'
import {
  SITE_INBOXES_ID,
  SITE_INBOXES_NAME,
  SITE_INBOXES_THREAD_ROWS,
  SITE_INBOXES_UNREAD,
} from '@/constants/site-inboxes-mail'
import { SITE_INBOUND_EMAIL_TO } from '@/constants/site-inbound-mail'
import { siteInboxesThreads } from '@/lib/site-inboxes'
import type { DocsSceneInboxProps } from '@/types/types/docs'
import { PencilSimpleLine } from '@phosphor-icons/react'
import { DASHBOARD_INBOX_FOLDERS } from '@repo/api/constants/dashboard-inboxes'
import { m } from '@repo/messages/paraglide/messages'
import { ActionButton } from '@repo/ui/components/action-button'
import { DataTable } from '@repo/ui/components/data-table'
import { PageTabs } from '@repo/ui/components/page-tabs'
import { useMemo } from 'react'

export function DocsSceneInbox({ scene, mark, step }: DocsSceneInboxProps) {
  const threadColumns = useMemo(() => DASHBOARD_THREAD_COLUMNS(), [])
  const tabItems = useMemo(() => dashboardInboxTabItems(SITE_INBOXES_ID), [])
  const folder = DASHBOARD_FOLDER_LOOKS[DASHBOARD_INBOX_FOLDERS.INBOX]

  return (
    <DocsSceneWindow scene={scene}>
      <DocsScenePage
        screen={DASHBOARD_SCREENS.INBOX}
        eyebrow={m['dashboard.inbox.eyebrow']()}
        title={<DashboardInboxTitle name={SITE_INBOXES_NAME} unread={SITE_INBOXES_UNREAD} receiving />}
        description={SITE_INBOUND_EMAIL_TO}
        searchLabel={m['dashboard.threads.search']()}
        searchPlaceholder={m['dashboard.threads.searchPlaceholder']()}
        tabs={
          <PageTabs
            aria-label={m['dashboard.inbox.tabs.label']()}
            value={DASHBOARD_INBOX_TABS.THREADS}
            items={tabItems}
          />
        }
        action={
          <ActionButton size="sm" keys={DASHBOARD_ACTION_KEYS} bind={false}>
            <PencilSimpleLine />
            {m['dashboard.threads.newEmail']()}
          </ActionButton>
        }
        toolbar={
          <DashboardFilterSelect
            label={m['dashboard.threads.folder']()}
            value={DASHBOARD_INBOX_FOLDERS.INBOX}
            onValueChange={() => undefined}
            options={[
              { value: DASHBOARD_INBOX_FOLDERS.INBOX, label: folder.label(), description: '' },
            ]}
          />
        }
      >
        <DocsWalkthroughMark
          id={DOCS_SCENE_MARKS.THREAD_LIST}
          mark={mark}
          step={step}
          className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
        >
          <DataTable
            items={siteInboxesThreads().slice(0, SITE_INBOXES_THREAD_ROWS)}
            columns={threadColumns}
            itemKey={(row) => row.id}
            empty={dashboardThreadsEmpty(false, DASHBOARD_INBOX_FOLDERS.INBOX)}
          />
        </DocsWalkthroughMark>
      </DocsScenePage>
    </DocsSceneWindow>
  )
}
