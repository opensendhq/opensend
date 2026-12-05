import {
  DASHBOARD_DESIGN_CANVAS_HINT_LABEL_CLASS,
  DASHBOARD_DESIGN_CANVAS_LINE_CLASS,
  DASHBOARD_DESIGN_CANVAS_LINE_DOT_CLASS,
  DASHBOARD_DESIGN_CANVAS_POSITIONS,
  DASHBOARD_DESIGN_CANVAS_RING_CLASS,
} from '@/constants/dashboard-design-canvas'
import type { DashboardDesignCanvasHintProps } from '@/types/interfaces/dashboard-design-canvas'
import { cn } from '@repo/ui/lib/utils'

export function DashboardDesignCanvasHint({ hint }: DashboardDesignCanvasHintProps) {
  return hint.kind === DASHBOARD_DESIGN_CANVAS_POSITIONS.INSIDE ? (
    <div
      className={DASHBOARD_DESIGN_CANVAS_RING_CLASS}
      style={{ top: hint.top, left: hint.left, width: hint.width, height: hint.height }}
    >
      <span className={cn(DASHBOARD_DESIGN_CANVAS_HINT_LABEL_CLASS, '-top-2 left-2')}>
        {hint.label}
      </span>
    </div>
  ) : (
    <div
      className={DASHBOARD_DESIGN_CANVAS_LINE_CLASS}
      style={{ top: hint.top - 1, left: hint.left, width: hint.width }}
    >
      <span className={DASHBOARD_DESIGN_CANVAS_LINE_DOT_CLASS} />
      <span className={cn(DASHBOARD_DESIGN_CANVAS_HINT_LABEL_CLASS, '-top-2.5 right-0')}>
        {hint.label}
      </span>
    </div>
  )
}
