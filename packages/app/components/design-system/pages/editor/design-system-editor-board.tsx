import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DASHBOARD_PREVIEW_DARK_NOTE,
  DASHBOARD_PREVIEW_DEVICES,
  DASHBOARD_PREVIEW_FIRST_VIEW,
  DASHBOARD_PREVIEW_SCHEMES,
  DASHBOARD_PREVIEW_SCHEME_LABEL,
} from '@/constants/dashboard-preview'
import {
  DASHBOARD_STUDIO_DEVICE_LABEL,
  DASHBOARD_STUDIO_NOTHING_WRITTEN,
  DASHBOARD_STUDIO_NO_SUBJECT,
} from '@/constants/dashboard-studio'
import {
  DESIGN_SYSTEM_EDITOR_BOARD_BAR_CLASS,
  DESIGN_SYSTEM_EDITOR_BOARD_CLASS,
  DESIGN_SYSTEM_EDITOR_BOARD_FROM,
  DESIGN_SYSTEM_EDITOR_BOARD_HINT,
  DESIGN_SYSTEM_EDITOR_BOARD_HTML,
  DESIGN_SYSTEM_EDITOR_BOARD_LABEL,
  DESIGN_SYSTEM_EDITOR_BOARD_NOTE,
  DESIGN_SYSTEM_EDITOR_BOARD_SUBJECT,
  DESIGN_SYSTEM_EDITOR_BOARD_TITLE,
} from '@/constants/design-system-editor-board'
import { EmailPreviewBoard } from '@repo/ui/components/email-preview-board'
import { SegmentedToggle } from '@repo/ui/components/segmented-toggle'
import { SEGMENTED_TABS_SIZES } from '@repo/ui/constants/ui'
import type { EmailPreviewBoardView } from '@repo/ui/types/interfaces/mail'
import { useMemo, useState } from 'react'

export function DesignSystemEditorBoard() {
  const previewDevices = useMemo(() => DASHBOARD_PREVIEW_DEVICES(), [])
  const previewSchemes = useMemo(() => DASHBOARD_PREVIEW_SCHEMES(), [])
  const [view, setView] = useState<EmailPreviewBoardView>(DASHBOARD_PREVIEW_FIRST_VIEW)

  return (
    <DesignSystemExample
      title={DESIGN_SYSTEM_EDITOR_BOARD_TITLE}
      uses={['email-preview-board', 'email-preview-board-sheet', 'email-preview-board-label']}
      note={DESIGN_SYSTEM_EDITOR_BOARD_NOTE}
      bodyClassName="block p-0"
    >
      <div className={DESIGN_SYSTEM_EDITOR_BOARD_BAR_CLASS}>
        <span className="text-muted-foreground mr-auto text-xs">
          {DESIGN_SYSTEM_EDITOR_BOARD_HINT}
        </span>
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
      </div>
      <EmailPreviewBoard
        className={DESIGN_SYSTEM_EDITOR_BOARD_CLASS}
        title={DESIGN_SYSTEM_EDITOR_BOARD_LABEL}
        subject={DESIGN_SYSTEM_EDITOR_BOARD_SUBJECT}
        from={DESIGN_SYSTEM_EDITOR_BOARD_FROM}
        html={DESIGN_SYSTEM_EDITOR_BOARD_HTML}
        devices={previewDevices}
        schemes={previewSchemes}
        view={view}
        onViewChange={setView}
        note={DASHBOARD_PREVIEW_DARK_NOTE()}
        subjectFallback={DASHBOARD_STUDIO_NO_SUBJECT()}
        emptyLabel={DASHBOARD_STUDIO_NOTHING_WRITTEN()}
      />
    </DesignSystemExample>
  )
}
