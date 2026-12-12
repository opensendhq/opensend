import { DashboardPreviewPane } from '@/components/dashboard/dashboard-preview-pane'
import {
  DASHBOARD_BROADCAST_PREVIEW_LABEL,
  DASHBOARD_BROADCAST_SAMPLE,
  DASHBOARD_BROADCAST_UNSUBSCRIBE_NOTE,
} from '@/constants/dashboard-studio'
import { messageFilled } from '@/lib/dashboard-studio'
import type { DashboardBroadcastPreviewProps } from '@/types/interfaces/dashboard-studio'

export function DashboardBroadcastPreview({
  subject,
  from,
  html,
  text,
  recipients,
}: DashboardBroadcastPreviewProps) {
  return (
    <DashboardPreviewPane
      title={DASHBOARD_BROADCAST_PREVIEW_LABEL()}
      subject={messageFilled(subject, DASHBOARD_BROADCAST_SAMPLE(), false)}
      from={from}
      html={messageFilled(html, DASHBOARD_BROADCAST_SAMPLE(), true)}
      text={messageFilled(text, DASHBOARD_BROADCAST_SAMPLE(), false)}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-3 py-2.5">
        <p className="text-foreground text-support font-medium">{recipients}</p>
        <p className="text-muted-foreground text-caption">
          {DASHBOARD_BROADCAST_UNSUBSCRIBE_NOTE()}
        </p>
      </div>
    </DashboardPreviewPane>
  )
}
