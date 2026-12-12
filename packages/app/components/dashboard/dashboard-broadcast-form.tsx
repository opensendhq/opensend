import { DashboardBroadcastFields } from '@/components/dashboard/dashboard-broadcast-fields'
import { DashboardBroadcastPreview } from '@/components/dashboard/dashboard-broadcast-preview'
import { DashboardMessagePane } from '@/components/dashboard/dashboard-message-pane'
import { DashboardStudioField } from '@/components/dashboard/dashboard-studio-field'
import { DashboardStudioSplit } from '@/components/dashboard/dashboard-studio-split'
import {
  DASHBOARD_BROADCAST_BODY_HINT,
  DASHBOARD_BROADCAST_HTML_LABEL,
  DASHBOARD_BROADCAST_SPLIT_ID,
  DASHBOARD_BROADCAST_SUBJECT_PLACEHOLDER,
  DASHBOARD_BROADCAST_TEXT_LABEL,
  DASHBOARD_STUDIO_SUBJECT_LABEL,
} from '@/constants/dashboard-studio'
import type { DashboardBroadcastFormProps } from '@/types/interfaces/dashboard-studio'
import { DASHBOARD_TEXT_MAX } from '@repo/api/constants/dashboard'

export function DashboardBroadcastForm({
  draft,
  audiences,
  recipients,
  onChange,
  onSubmit,
}: DashboardBroadcastFormProps) {
  return (
    <DashboardStudioSplit
      storageId={DASHBOARD_BROADCAST_SPLIT_ID}
      message={
        <DashboardMessagePane
          html={draft.html}
          text={draft.text}
          onHtml={(html) => onChange({ html })}
          onText={(text) => onChange({ text })}
          onSubmit={onSubmit}
          htmlLabel={DASHBOARD_BROADCAST_HTML_LABEL()}
          textLabel={DASHBOARD_BROADCAST_TEXT_LABEL()}
          hint={DASHBOARD_BROADCAST_BODY_HINT()}
        >
          <DashboardBroadcastFields draft={draft} audiences={audiences} onChange={onChange} />
          <DashboardStudioField
            label={DASHBOARD_STUDIO_SUBJECT_LABEL()}
            value={draft.subject}
            placeholder={DASHBOARD_BROADCAST_SUBJECT_PLACEHOLDER()}
            maxLength={DASHBOARD_TEXT_MAX}
            onValueChange={(subject) => onChange({ subject })}
          />
        </DashboardMessagePane>
      }
      preview={
        <DashboardBroadcastPreview
          subject={draft.subject}
          from={draft.from}
          html={draft.html}
          text={draft.text}
          recipients={recipients}
        />
      }
    />
  )
}
