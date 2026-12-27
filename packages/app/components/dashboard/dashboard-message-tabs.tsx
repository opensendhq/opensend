import type { DashboardMessageTabsProps } from '@/types/interfaces/dashboard-lists'
import { DASHBOARD_MESSAGE_TABS } from '@/constants/dashboard-email-lists'
import { EmailBodyFrame } from '@repo/ui/components/email-body-frame'
import { PageTabs, TabsContent } from '@repo/ui/components/page-tabs'
import { DASHBOARD_JSON_INDENT } from '@/constants/dashboard-live'
import { Code, Eye, TextAlignLeft } from '@phosphor-icons/react'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { m } from '@repo/messages/paraglide/messages'

export function DashboardMessageTabs({
  subject,
  html,
  text,
  source,
  tab,
  onTabChange,
  inlineImages,
}: DashboardMessageTabsProps) {
  return (
    <PageTabs<string>
      aria-label={m['dashboard.messageTabs.message']()}
      value={tab}
      onValueChange={onTabChange}
      defaultValue={tab === undefined ? DASHBOARD_MESSAGE_TABS.PREVIEW : undefined}
      items={[
        {
          value: DASHBOARD_MESSAGE_TABS.PREVIEW,
          label: m['dashboard.messageTabs.preview'](),
          icon: Eye,
        },
        {
          value: DASHBOARD_MESSAGE_TABS.TEXT,
          label: m['dashboard.messageTabs.plainText'](),
          icon: TextAlignLeft,
        },
        {
          value: DASHBOARD_MESSAGE_TABS.JSON,
          label: m['dashboard.messageTabs.json'](),
          icon: Code,
        },
      ]}
    >
      <TabsContent value={DASHBOARD_MESSAGE_TABS.PREVIEW} className="mt-5">
        {html ? (
          <EmailBodyFrame
            html={html}
            title={subject}
            inlineImages={inlineImages}
            className="rounded-surface border"
          />
        ) : (
          <CodeFigure code={text ?? ''} plain caption="text/plain" />
        )}
      </TabsContent>
      <TabsContent value={DASHBOARD_MESSAGE_TABS.TEXT} className="mt-5">
        <CodeFigure code={text ?? ''} plain caption="text/plain" />
      </TabsContent>
      <TabsContent value={DASHBOARD_MESSAGE_TABS.JSON} className="mt-5">
        <CodeFigure
          code={source ? JSON.stringify(source, null, DASHBOARD_JSON_INDENT) : ''}
          plain
          caption={m['dashboard.messageTabs.asTheApiReturns']()}
        />
      </TabsContent>
    </PageTabs>
  )
}
