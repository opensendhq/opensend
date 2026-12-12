import {
  DASHBOARD_STUDIO_EDITOR_CLASS,
  DASHBOARD_STUDIO_HINT_CLASS,
  DASHBOARD_STUDIO_MESSAGE_TITLE,
  DASHBOARD_STUDIO_MODES,
  DASHBOARD_STUDIO_MODE_ITEMS,
  DASHBOARD_STUDIO_MODE_LABEL,
} from '@/constants/dashboard-studio'
import type { DashboardMessagePaneProps } from '@/types/interfaces/dashboard-studio'
import type { DashboardStudioMode } from '@/types/types/dashboard-studio'
import { CodeEditor } from '@repo/ui/components/code-editor'
import { SegmentedToggle } from '@repo/ui/components/segmented-toggle'
import { StudioPane } from '@repo/ui/components/shell/studio-pane'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { SEGMENTED_TABS_SIZES } from '@repo/ui/constants/ui'
import { useMemo, useState } from 'react'

export function DashboardMessagePane({
  html,
  text,
  onHtml,
  onText,
  onSubmit,
  htmlLabel,
  textLabel,
  hint,
  children,
}: DashboardMessagePaneProps) {
  const studioModeItems = useMemo(() => DASHBOARD_STUDIO_MODE_ITEMS(), [])
  const [mode, setMode] = useState<DashboardStudioMode>(DASHBOARD_STUDIO_MODES.HTML)
  const plain = mode === DASHBOARD_STUDIO_MODES.TEXT

  return (
    <StudioPane
      title={DASHBOARD_STUDIO_MESSAGE_TITLE()}
      bodyClassName="flex flex-col"
      actions={
        <SegmentedToggle
          items={studioModeItems}
          size={SEGMENTED_TABS_SIZES.COMPACT}
          value={mode}
          onValueChange={setMode}
          aria-label={DASHBOARD_STUDIO_MODE_LABEL()}
        />
      }
    >
      <form
        className="shrink-0"
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit()
        }}
      >
        {children}
        <button type="submit" hidden />
      </form>
      <p className={DASHBOARD_STUDIO_HINT_CLASS}>{hint}</p>
      <CodeEditor
        key={mode}
        value={plain ? text : html}
        onValueChange={plain ? onText : onHtml}
        language={plain ? CODE_LANGUAGES.TEXT : CODE_LANGUAGES.HTML}
        label={plain ? textLabel : htmlLabel}
        className={DASHBOARD_STUDIO_EDITOR_CLASS}
      />
    </StudioPane>
  )
}
