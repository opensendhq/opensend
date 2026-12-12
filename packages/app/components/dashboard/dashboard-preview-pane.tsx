import {
  DASHBOARD_PREVIEW_DEVICES,
  DASHBOARD_PREVIEW_FIRST_VIEW,
  DASHBOARD_PREVIEW_SCHEMES,
  DASHBOARD_PREVIEW_SCHEME_LABEL,
  previewNote,
} from '@/constants/dashboard-preview'
import {
  DASHBOARD_STUDIO_DEVICE_LABEL,
  DASHBOARD_STUDIO_FOOT_CLASS,
  DASHBOARD_STUDIO_NOTHING_WRITTEN,
  DASHBOARD_STUDIO_NO_SUBJECT,
  DASHBOARD_STUDIO_PREVIEW_TITLE,
} from '@/constants/dashboard-studio'
import type { DashboardPreviewPaneProps } from '@/types/interfaces/dashboard-studio'
import { EmailPreviewBoard } from '@repo/ui/components/email-preview-board'
import { SegmentedToggle } from '@repo/ui/components/segmented-toggle'
import { StudioPane } from '@repo/ui/components/shell/studio-pane'
import { SEGMENTED_TABS_SIZES } from '@repo/ui/constants/ui'
import type { EmailPreviewBoardView } from '@repo/ui/types/interfaces/mail'
import { useMemo, useState } from 'react'

export function DashboardPreviewPane({
  title,
  subject,
  from,
  html,
  text,
  children,
}: DashboardPreviewPaneProps) {
  const previewDevices = useMemo(() => DASHBOARD_PREVIEW_DEVICES(), [])
  const previewSchemes = useMemo(() => DASHBOARD_PREVIEW_SCHEMES(), [])
  const [view, setView] = useState<EmailPreviewBoardView>(DASHBOARD_PREVIEW_FIRST_VIEW)
  const written = Boolean(html.trim() || text.trim())

  return (
    <StudioPane
      title={DASHBOARD_STUDIO_PREVIEW_TITLE()}
      bodyClassName="flex flex-col"
      actions={
        written ? (
          <>
            <SegmentedToggle
              iconOnly
              items={previewDevices}
              size={SEGMENTED_TABS_SIZES.COMPACT}
              value={view.device}
              onValueChange={(device) => setView((current) => ({ ...current, device }))}
              aria-label={DASHBOARD_STUDIO_DEVICE_LABEL()}
            />
            <SegmentedToggle
              iconOnly
              items={previewSchemes}
              size={SEGMENTED_TABS_SIZES.COMPACT}
              value={view.scheme}
              onValueChange={(scheme) => setView((current) => ({ ...current, scheme }))}
              aria-label={DASHBOARD_PREVIEW_SCHEME_LABEL()}
            />
          </>
        ) : null
      }
    >
      <EmailPreviewBoard
        className="flex-1"
        title={title}
        subject={subject}
        from={from}
        html={html}
        text={text}
        devices={previewDevices}
        schemes={previewSchemes}
        view={view}
        onViewChange={setView}
        note={previewNote(html)}
        subjectFallback={DASHBOARD_STUDIO_NO_SUBJECT()}
        emptyLabel={DASHBOARD_STUDIO_NOTHING_WRITTEN()}
      />
      {children ? <div className={DASHBOARD_STUDIO_FOOT_CLASS}>{children}</div> : null}
    </StudioPane>
  )
}
