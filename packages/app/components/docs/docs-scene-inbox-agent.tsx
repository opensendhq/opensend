import { DashboardInboxAgentActions } from '@/components/dashboard/dashboard-inbox-agent-actions'
import { DashboardInboxAgentText } from '@/components/dashboard/dashboard-inbox-agent-text'
import { DashboardInboxTitle } from '@/components/dashboard/dashboard-inbox-title'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { dashboardInboxTabItems } from '@/constants/dashboard-inbox-tabs'
import { DASHBOARD_INBOX_TABS } from '@/constants/dashboard-tabs'
import {
  DOCS_SCENE_MARKS,
  DOCS_SCENE_PAGE_CLASS,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import { SITE_INBOUND_EMAIL_TO } from '@/constants/site-inbound-mail'
import {
  SITE_INBOXES_AGENT,
  SITE_INBOXES_ID,
  SITE_INBOXES_NAME,
  SITE_INBOXES_UNREAD,
} from '@/constants/site-inboxes-mail'
import type { DocsSceneInboxAgentProps } from '@/types/types/docs'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { PageTabs } from '@repo/ui/components/page-tabs'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { useMemo } from 'react'

export function DocsSceneInboxAgent({ scene, mark, step }: DocsSceneInboxAgentProps) {
  const tabItems = useMemo(() => dashboardInboxTabItems(SITE_INBOXES_ID), [])
  const values = SITE_INBOXES_AGENT()

  return (
    <DocsSceneWindow scene={scene}>
      <ShellPage
        eyebrow={m['dashboard.inbox.eyebrow']()}
        title={<DashboardInboxTitle name={SITE_INBOXES_NAME} unread={SITE_INBOXES_UNREAD} receiving />}
        description={SITE_INBOUND_EMAIL_TO}
        className={DOCS_SCENE_PAGE_CLASS}
        tabs={
          <PageTabs
            aria-label={m['dashboard.inbox.tabs.label']()}
            value={DASHBOARD_INBOX_TABS.AGENT}
            items={tabItems}
          />
        }
      >
        <DocsWalkthroughMark
          id={DOCS_SCENE_MARKS.AGENT_INSTRUCTIONS}
          mark={mark}
          step={step}
          className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
        >
          <DashboardInboxAgentText
            values={values}
            running
            perDay={null}
            disabled={false}
            onChange={() => undefined}
          />
        </DocsWalkthroughMark>
        <DocsWalkthroughMark
          id={DOCS_SCENE_MARKS.AGENT_ACTIONS}
          mark={mark}
          step={step}
          className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
        >
          <DashboardInboxAgentActions
            values={values}
            disabled={false}
            onChange={() => undefined}
          />
        </DocsWalkthroughMark>
        <DocsWalkthroughMark id={DOCS_SCENE_MARKS.SAVE_AGENT} mark={mark} step={step}>
          <Button type="button">{m['dashboard.inbox.saveAgent']()}</Button>
        </DocsWalkthroughMark>
      </ShellPage>
    </DocsSceneWindow>
  )
}
