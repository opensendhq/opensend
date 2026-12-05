import { DASHBOARD_JSON_INDENT } from '@/constants/dashboard-live'
import type { DashboardMessageTabsProps } from '@/types/interfaces/dashboard-lists'
import { Code, Eye, TextAlignLeft } from '@phosphor-icons/react'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { EmailBodyFrame } from '@repo/ui/components/email-body-frame'
import { PageTabs, TabsContent } from '@repo/ui/components/page-tabs'

export function DashboardMessageTabs({ subject, html, text, source }: DashboardMessageTabsProps) {
  return (
    <PageTabs
      aria-label="Message"
      defaultValue="preview"
      items={[
        { value: 'preview', label: 'Preview', icon: Eye },
        { value: 'text', label: 'Plain text', icon: TextAlignLeft },
        { value: 'json', label: 'JSON', icon: Code },
      ]}
    >
      <TabsContent value="preview" className="mt-5">
        {html ? (
          <EmailBodyFrame html={html} title={subject} className="rounded-surface border" />
        ) : (
          <CodeFigure code={text ?? ''} plain caption="text/plain" />
        )}
      </TabsContent>
      <TabsContent value="text" className="mt-5">
        <CodeFigure code={text ?? ''} plain caption="text/plain" />
      </TabsContent>
      <TabsContent value="json" className="mt-5">
        <CodeFigure
          code={source ? JSON.stringify(source, null, DASHBOARD_JSON_INDENT) : ''}
          plain
          caption="As the API returns it"
        />
      </TabsContent>
    </PageTabs>
  )
}
