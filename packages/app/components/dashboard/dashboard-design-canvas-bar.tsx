import { DASHBOARD_DESIGN_KIND_DETAILS } from '@/constants/dashboard-design-panels'
import { DashboardDesignCanvasMenu } from '@/components/dashboard/dashboard-design-canvas-menu'
import {
  DASHBOARD_DESIGN_CANVAS_BUTTON_CLASS,
  DASHBOARD_DESIGN_CANVAS_HANDLE,
  DASHBOARD_DESIGN_CANVAS_HANDLE_CLASS,
  DASHBOARD_DESIGN_CANVAS_NAME_CLASS,
  DASHBOARD_DESIGN_CANVAS_TOOLBAR_CLASS,
  DASHBOARD_DESIGN_CANVAS_TOOLBAR_HEIGHT,
  DASHBOARD_DESIGN_CANVAS_TOOLBAR_HIDDEN_CLASS,
} from '@/constants/dashboard-design-canvas'
import type { DashboardDesignCanvasBarProps } from '@/types/interfaces/dashboard-design-canvas'
import { DotsSixVertical } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { cn } from '@repo/ui/lib/utils'

export function DashboardDesignCanvasBar({
  ref,
  kind,
  placement,
  hidden,
  canMoveUp,
  canMoveDown,
  hasParent,
  onAction,
  onSelect,
  onDragStart,
  onMenuOpenChange,
  onMenuCloseAutoFocus,
  onPointerLeave,
}: DashboardDesignCanvasBarProps) {
  const { icon: Icon, label } = DASHBOARD_DESIGN_KIND_DETAILS[kind]

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label()}
      inert={hidden}
      className={cn(
        DASHBOARD_DESIGN_CANVAS_TOOLBAR_CLASS,
        hidden && DASHBOARD_DESIGN_CANVAS_TOOLBAR_HIDDEN_CLASS,
      )}
      style={{
        top: placement.top,
        left: placement.left,
        height: DASHBOARD_DESIGN_CANVAS_TOOLBAR_HEIGHT,
        transform: `translateX(min(0px, calc(${placement.room}px - 100%)))`,
      }}
      onPointerLeave={onPointerLeave}
    >
      <Button
        type="button"
        variant="quiet"
        size="iconTiny"
        draggable
        onDragStart={onDragStart}
        onClick={onSelect}
        aria-label={DASHBOARD_DESIGN_CANVAS_HANDLE()}
        title={DASHBOARD_DESIGN_CANVAS_HANDLE()}
        className={cn(DASHBOARD_DESIGN_CANVAS_BUTTON_CLASS, DASHBOARD_DESIGN_CANVAS_HANDLE_CLASS)}
      >
        <DotsSixVertical aria-hidden weight="bold" />
      </Button>
      <Button
        type="button"
        variant="quiet"
        size="tiny"
        onClick={onSelect}
        className={cn(DASHBOARD_DESIGN_CANVAS_BUTTON_CLASS, DASHBOARD_DESIGN_CANVAS_NAME_CLASS)}
      >
        <Icon aria-hidden />
        <span className="truncate">{label()}</span>
      </Button>
      <DashboardDesignCanvasMenu
        canMoveUp={canMoveUp}
        canMoveDown={canMoveDown}
        hasParent={hasParent}
        onAction={onAction}
        onMenuOpenChange={onMenuOpenChange}
        onMenuCloseAutoFocus={onMenuCloseAutoFocus}
      />
    </div>
  )
}
