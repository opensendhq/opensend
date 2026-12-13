import {
  DASHBOARD_STUDIO_HANDLE_CLASS,
  DASHBOARD_STUDIO_MESSAGE_SIZE,
  DASHBOARD_STUDIO_PANE_MIN_SIZE,
  DASHBOARD_STUDIO_PANEL_IDS,
  DASHBOARD_STUDIO_PANELS,
  DASHBOARD_STUDIO_PREVIEW_SIZE,
  DASHBOARD_STUDIO_STACK_CLASS,
  DASHBOARD_STUDIO_STACK_MESSAGE_CLASS,
  DASHBOARD_STUDIO_STACK_PREVIEW_CLASS,
} from '@/constants/dashboard-studio'
import type { DashboardStudioSplitProps } from '@/types/interfaces/dashboard-studio'
import { ScrollFade } from '@repo/ui/components/scroll-fade'
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@repo/ui/components/resizable'
import { SHELL_WIDE_QUERY } from '@repo/ui/constants/shell'
import { useMediaQuery } from '@repo/ui/hooks/use-media-query'

export function DashboardStudioSplit({ storageId, message, preview }: DashboardStudioSplitProps) {
  const wide = useMediaQuery(SHELL_WIDE_QUERY)

  if (!wide) {
    return (
      <ScrollFade className={DASHBOARD_STUDIO_STACK_CLASS}>
        <div className={DASHBOARD_STUDIO_STACK_MESSAGE_CLASS}>{message}</div>
        <div className={DASHBOARD_STUDIO_STACK_PREVIEW_CLASS}>{preview}</div>
      </ScrollFade>
    )
  }

  return (
    <ResizablePanelGroup
      orientation="horizontal"
      autoSaveId={storageId}
      panelIds={DASHBOARD_STUDIO_PANEL_IDS}
    >
      <ResizablePanel
        id={DASHBOARD_STUDIO_PANELS.MESSAGE}
        defaultSize={DASHBOARD_STUDIO_MESSAGE_SIZE}
        minSize={DASHBOARD_STUDIO_PANE_MIN_SIZE}
      >
        {message}
      </ResizablePanel>
      <ResizableHandle className={DASHBOARD_STUDIO_HANDLE_CLASS} />
      <ResizablePanel
        id={DASHBOARD_STUDIO_PANELS.PREVIEW}
        defaultSize={DASHBOARD_STUDIO_PREVIEW_SIZE}
        minSize={DASHBOARD_STUDIO_PANE_MIN_SIZE}
      >
        {preview}
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
