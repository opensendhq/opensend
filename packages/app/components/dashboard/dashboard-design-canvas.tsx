import { DashboardDesignCanvasHint } from '@/components/dashboard/dashboard-design-canvas-hint'
import { DashboardDesignCanvasToolbar } from '@/components/dashboard/dashboard-design-canvas-toolbar'
import {
  DASHBOARD_DESIGN_CANVAS_CLASS,
  DASHBOARD_DESIGN_CANVAS_DARK_PAPER,
  DASHBOARD_DESIGN_CANVAS_EMPTY,
  DASHBOARD_DESIGN_CANVAS_EMPTY_CLASS,
  DASHBOARD_DESIGN_CANVAS_EMPTY_HINT,
  DASHBOARD_DESIGN_CANVAS_HOST_CLASS,
  DASHBOARD_DESIGN_CANVAS_LABEL,
  DASHBOARD_DESIGN_CANVAS_PAPER,
  DASHBOARD_DESIGN_CANVAS_SCROLLER_CLASS,
  DASHBOARD_DESIGN_CANVAS_WIDTH_VARIABLE,
  DASHBOARD_DESIGN_CANVAS_ZOOM_VARIABLE,
} from '@/constants/dashboard-design-canvas'
import { useDashboardDesignCanvasFit } from '@/hooks/use-dashboard-design-canvas-fit'
import { useDashboardDesignCanvasEvents } from '@/hooks/use-dashboard-design-canvas-events'
import { useDashboardDesignCanvasPaint } from '@/hooks/use-dashboard-design-canvas-paint'
import { useDashboardDesignCanvasState } from '@/hooks/use-dashboard-design-canvas-state'
import { useDashboardDesignCanvasToolbar } from '@/hooks/use-dashboard-design-canvas-toolbar'
import type { DashboardDesignCanvasProps } from '@/types/interfaces/dashboard-design'
import { SquaresFour } from '@phosphor-icons/react'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { ScrollFade } from '@repo/ui/components/scroll-fade'
import { EMAIL_FRAME_SCHEMES } from '@repo/ui/constants/mail'
import { cn } from '@repo/ui/lib/utils'
import type { CSSProperties } from 'react'

export function DashboardDesignCanvas({
  html,
  body,
  selectedId,
  onSelect,
  onChange,
  stale = false,
  revision = 0,
  width,
  ground,
  scheme = EMAIL_FRAME_SCHEMES.LIGHT,
  drawn = body,
  className,
}: DashboardDesignCanvasProps) {
  const canvas = useDashboardDesignCanvasState({
    body,
    selectedId,
    onSelect,
    onChange,
    html,
    scheme,
    drawn,
  })
  const shown = useDashboardDesignCanvasPaint({
    canvas,
    html,
    revision,
    body,
    selectedId,
    scheme,
    drawn,
  })
  const zoom = useDashboardDesignCanvasFit(canvas.scrollerRef, !width)
  useDashboardDesignCanvasEvents(canvas)
  const toolbar = useDashboardDesignCanvasToolbar({
    canvas,
    body,
    selectedId,
    onSelect,
    onChange,
    html,
    revision,
  })
  const { wrapperRef, scrollerRef, hostRef, hint, dragging } = canvas
  const paper =
    shown === EMAIL_FRAME_SCHEMES.DARK
      ? DASHBOARD_DESIGN_CANVAS_DARK_PAPER
      : DASHBOARD_DESIGN_CANVAS_PAPER
  const sized = {
    ...(width ? { [DASHBOARD_DESIGN_CANVAS_WIDTH_VARIABLE]: `${width}px` } : {}),
    ...(zoom < 1 ? { [DASHBOARD_DESIGN_CANVAS_ZOOM_VARIABLE]: String(zoom) } : {}),
  }

  return (
    <div
      ref={wrapperRef}
      tabIndex={0}
      role="group"
      aria-label={DASHBOARD_DESIGN_CANVAS_LABEL()}
      className={cn(DASHBOARD_DESIGN_CANVAS_CLASS, width && 'bg-muted', className)}
      style={width ? undefined : { backgroundColor: ground ?? paper }}
    >
      <ScrollFade
        ref={scrollerRef}
        data-stale={stale || undefined}
        className={DASHBOARD_DESIGN_CANVAS_SCROLLER_CLASS}
      >
        <div
          ref={hostRef}
          className={DASHBOARD_DESIGN_CANVAS_HOST_CLASS}
          style={sized as CSSProperties}
        />
      </ScrollFade>
      {body.length === 0 && !hint && !dragging ? (
        <div className={DASHBOARD_DESIGN_CANVAS_EMPTY_CLASS}>
          <EmptySlot
            icon={SquaresFour}
            title={DASHBOARD_DESIGN_CANVAS_EMPTY()}
            description={DASHBOARD_DESIGN_CANVAS_EMPTY_HINT()}
          />
        </div>
      ) : null}
      <DashboardDesignCanvasToolbar canvas={canvas} toolbar={toolbar} />
      {hint ? <DashboardDesignCanvasHint hint={hint} /> : null}
    </div>
  )
}
