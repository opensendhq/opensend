import { DASHBOARD_JSON_INDENT } from '@/constants/dashboard-live'
import { DASHBOARD_MESSAGE_TABS } from '@/constants/dashboard-lists'
import type { DashboardMessageTabsProps } from '@/types/interfaces/dashboard-lists'
import { Code, Eye, TextAlignLeft } from '@phosphor-icons/react'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { EmailBodyFrame } from '@repo/ui/components/email-body-frame'
import { PageTabs, TabsContent } from '@repo/ui/components/page-tabs'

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
      aria-label="Message"
      value={tab}
      onValueChange={onTabChange}
      defaultValue={tab === undefined ? DASHBOARD_MESSAGE_TABS.PREVIEW : undefined}
      items={[
        { value: DASHBOARD_MESSAGE_TABS.PREVIEW, label: 'Preview', icon: Eye },
        { value: DASHBOARD_MESSAGE_TABS.TEXT, label: 'Plain text', icon: TextAlignLeft },
        { value: DASHBOARD_MESSAGE_TABS.JSON, label: 'JSON', icon: Code },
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
          caption="As the API returns it"
        />
      </TabsContent>
    </PageTabs>
  )
}
