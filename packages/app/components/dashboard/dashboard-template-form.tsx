import { DashboardMessagePane } from '@/components/dashboard/dashboard-message-pane'
import { DashboardPreviewPane } from '@/components/dashboard/dashboard-preview-pane'
import { DashboardStudioField } from '@/components/dashboard/dashboard-studio-field'
import { DashboardStudioSplit } from '@/components/dashboard/dashboard-studio-split'
import { DashboardTemplateVariables } from '@/components/dashboard/dashboard-template-variables'
import {
  DASHBOARD_STUDIO_FROM_LABEL,
  DASHBOARD_STUDIO_FROM_PLACEHOLDER,
  DASHBOARD_STUDIO_REPLY_LABEL,
  DASHBOARD_STUDIO_SUBJECT_LABEL,
  DASHBOARD_TEMPLATE_ALIAS_LABEL,
  DASHBOARD_TEMPLATE_ALIAS_PLACEHOLDER,
  DASHBOARD_TEMPLATE_BODY_HINT,
  DASHBOARD_TEMPLATE_HTML_LABEL,
  DASHBOARD_TEMPLATE_PREVIEW_LABEL,
  DASHBOARD_TEMPLATE_SPLIT_ID,
  DASHBOARD_TEMPLATE_SUBJECT_PLACEHOLDER,
  DASHBOARD_TEMPLATE_TEXT_LABEL,
  studioReplyPlaceholder,
} from '@/constants/dashboard-studio'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { messageFilled, studioReplyInvalid, templateVariables } from '@/lib/dashboard-studio'
import type { DashboardTemplateFormProps } from '@/types/interfaces/dashboard-studio'
import { DASHBOARD_NAME_MAX, DASHBOARD_TEXT_MAX } from '@repo/api/constants/dashboard'

export function DashboardTemplateForm({ draft, onChange, onSubmit }: DashboardTemplateFormProps) {
  const names = templateVariables(draft)
  const workspace = useDashboardWorkspace()

  return (
    <DashboardStudioSplit
      storageId={DASHBOARD_TEMPLATE_SPLIT_ID}
      message={
        <DashboardMessagePane
          html={draft.html}
          text={draft.text}
          onHtml={(html) => onChange({ html })}
          onText={(text) => onChange({ text })}
          onSubmit={onSubmit}
          htmlLabel={DASHBOARD_TEMPLATE_HTML_LABEL()}
          textLabel={DASHBOARD_TEMPLATE_TEXT_LABEL()}
          hint={DASHBOARD_TEMPLATE_BODY_HINT()}
        >
          <DashboardStudioField
            label={DASHBOARD_STUDIO_SUBJECT_LABEL()}
            value={draft.subject}
            placeholder={DASHBOARD_TEMPLATE_SUBJECT_PLACEHOLDER()}
            maxLength={DASHBOARD_TEXT_MAX}
            onValueChange={(subject) => onChange({ subject })}
          />
          <DashboardStudioField
            label={DASHBOARD_STUDIO_FROM_LABEL()}
            value={draft.from}
            placeholder={DASHBOARD_STUDIO_FROM_PLACEHOLDER()}
            maxLength={DASHBOARD_TEXT_MAX}
            onValueChange={(from) => onChange({ from })}
          />
          <DashboardStudioField
            label={DASHBOARD_STUDIO_REPLY_LABEL()}
            value={draft.replyTo}
            placeholder={studioReplyPlaceholder(workspace.data?.replyTo)}
            maxLength={DASHBOARD_TEXT_MAX}
            invalid={studioReplyInvalid(draft.replyTo)}
            onValueChange={(replyTo) => onChange({ replyTo })}
          />
          <DashboardStudioField
            label={DASHBOARD_TEMPLATE_ALIAS_LABEL()}
            value={draft.alias}
            placeholder={DASHBOARD_TEMPLATE_ALIAS_PLACEHOLDER}
            maxLength={DASHBOARD_NAME_MAX}
            invalid={!draft.alias.trim()}
            onValueChange={(alias) => onChange({ alias })}
          />
        </DashboardMessagePane>
      }
      preview={
        <DashboardPreviewPane
          title={DASHBOARD_TEMPLATE_PREVIEW_LABEL()}
          subject={messageFilled(draft.subject, draft.defaults, false)}
          from={draft.from}
          html={messageFilled(draft.html, draft.defaults, true)}
          text={messageFilled(draft.text, draft.defaults, false)}
        >
          <DashboardTemplateVariables
            names={names}
            defaults={draft.defaults}
            onChange={(defaults) => onChange({ defaults })}
          />
        </DashboardPreviewPane>
      }
    />
  )
}
