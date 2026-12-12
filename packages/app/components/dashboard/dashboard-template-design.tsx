import { DashboardDesignEditor } from '@/components/dashboard/dashboard-design-editor'
import { DashboardPreviewPane } from '@/components/dashboard/dashboard-preview-pane'
import { DashboardStudioField } from '@/components/dashboard/dashboard-studio-field'
import { DashboardTemplateVariables } from '@/components/dashboard/dashboard-template-variables'
import { DASHBOARD_DESIGN_VARIABLES_HEADING } from '@/constants/dashboard-design-panels-inspector'
import {
  DASHBOARD_DESIGN_TAB_ITEMS,
  DASHBOARD_DESIGN_TABS_LABEL,
} from '@/constants/dashboard-design-studio'
import {
  DASHBOARD_STUDIO_FROM_LABEL,
  DASHBOARD_STUDIO_FROM_PLACEHOLDER,
  DASHBOARD_STUDIO_REPLY_LABEL,
  DASHBOARD_TEMPLATE_ALIAS_LABEL,
  DASHBOARD_TEMPLATE_ALIAS_PLACEHOLDER,
  DASHBOARD_TEMPLATE_PREVIEW_LABEL,
  DASHBOARD_TEMPLATE_SUBJECT_PLACEHOLDER,
  studioReplyPlaceholder,
} from '@/constants/dashboard-studio'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { messageFilled, studioReplyInvalid, templateVariables } from '@/lib/dashboard-studio'
import type { DashboardTemplateDesignProps } from '@/types/interfaces/dashboard-design'
import { DASHBOARD_NAME_MAX, DASHBOARD_TEXT_MAX } from '@repo/api/constants/dashboard'
import { useMemo } from 'react'

export function DashboardTemplateDesign({
  template,
  draft,
  design,
  editor,
  onChange,
  onSubmit,
}: DashboardTemplateDesignProps) {
  const designTabItems = useMemo(() => DASHBOARD_DESIGN_TAB_ITEMS(), [])
  const workspace = useDashboardWorkspace()
  const names = templateVariables(draft)

  return (
    <DashboardDesignEditor
      tabs={designTabItems}
      tabsLabel={DASHBOARD_DESIGN_TABS_LABEL()}
      design={design}
      editor={editor}
      subject={draft.subject}
      subjectPlaceholder={DASHBOARD_TEMPLATE_SUBJECT_PLACEHOLDER()}
      onSubject={(subject) => onChange({ subject })}
      variables={names}
      variablesHeading={DASHBOARD_DESIGN_VARIABLES_HEADING()}
      onSubmit={onSubmit}
      preview={
        <DashboardPreviewPane
          title={DASHBOARD_TEMPLATE_PREVIEW_LABEL()}
          subject={messageFilled(draft.subject, draft.defaults, false)}
          from={draft.from}
          html={messageFilled(template.html, draft.defaults, true)}
          text={messageFilled(template.text ?? '', draft.defaults, false)}
        >
          <DashboardTemplateVariables
            names={names}
            defaults={draft.defaults}
            onChange={(defaults) => onChange({ defaults })}
          />
        </DashboardPreviewPane>
      }
      settings={
        <>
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
        </>
      }
    />
  )
}
