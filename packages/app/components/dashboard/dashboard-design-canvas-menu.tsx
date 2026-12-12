import { DASHBOARD_DESIGN_ACTIONS } from '@/constants/dashboard-design'
import {
  DASHBOARD_DESIGN_CANVAS_BUTTON_CLASS,
  DASHBOARD_DESIGN_CANVAS_DUPLICATE,
  DASHBOARD_DESIGN_CANVAS_DUPLICATE_KEYS,
  DASHBOARD_DESIGN_CANVAS_MORE,
  DASHBOARD_DESIGN_CANVAS_MOVE_DOWN,
  DASHBOARD_DESIGN_CANVAS_MOVE_DOWN_KEYS,
  DASHBOARD_DESIGN_CANVAS_MOVE_UP,
  DASHBOARD_DESIGN_CANVAS_MOVE_UP_KEYS,
  DASHBOARD_DESIGN_CANVAS_PARENT,
  DASHBOARD_DESIGN_CANVAS_PARENT_KEYS,
  DASHBOARD_DESIGN_CANVAS_REMOVE,
  DASHBOARD_DESIGN_CANVAS_REMOVE_KEYS,
} from '@/constants/dashboard-design-canvas'
import type { DashboardDesignCanvasMenuProps } from '@/types/interfaces/dashboard-design-canvas'
import {
  ArrowDown,
  ArrowElbowLeftUp,
  ArrowUp,
  CopySimple,
  DotsThree,
  Trash,
} from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu'
import { DROPDOWN_MENU_ITEM_VARIANTS } from '@repo/ui/constants/ui'

export function DashboardDesignCanvasMenu({
  canMoveUp,
  canMoveDown,
  hasParent,
  onAction,
  onMenuOpenChange,
  onMenuCloseAutoFocus,
}: DashboardDesignCanvasMenuProps) {
  return (
    <DropdownMenu onOpenChange={onMenuOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="quiet"
          size="iconTiny"
          aria-label={DASHBOARD_DESIGN_CANVAS_MORE()}
          className={DASHBOARD_DESIGN_CANVAS_BUTTON_CLASS}
        >
          <DotsThree aria-hidden weight="bold" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-52" onCloseAutoFocus={onMenuCloseAutoFocus}>
        <DropdownMenuItem onSelect={() => onAction(DASHBOARD_DESIGN_ACTIONS.DUPLICATE)}>
          <CopySimple aria-hidden />
          <span className="min-w-0 flex-1 truncate">{DASHBOARD_DESIGN_CANVAS_DUPLICATE()}</span>
          <DropdownMenuShortcut keys={DASHBOARD_DESIGN_CANVAS_DUPLICATE_KEYS} />
        </DropdownMenuItem>
        {canMoveUp ? (
          <DropdownMenuItem onSelect={() => onAction(DASHBOARD_DESIGN_ACTIONS.MOVE_UP)}>
            <ArrowUp aria-hidden />
            <span className="min-w-0 flex-1 truncate">{DASHBOARD_DESIGN_CANVAS_MOVE_UP()}</span>
            <DropdownMenuShortcut keys={DASHBOARD_DESIGN_CANVAS_MOVE_UP_KEYS} />
          </DropdownMenuItem>
        ) : null}
        {canMoveDown ? (
          <DropdownMenuItem onSelect={() => onAction(DASHBOARD_DESIGN_ACTIONS.MOVE_DOWN)}>
            <ArrowDown aria-hidden />
            <span className="min-w-0 flex-1 truncate">{DASHBOARD_DESIGN_CANVAS_MOVE_DOWN()}</span>
            <DropdownMenuShortcut keys={DASHBOARD_DESIGN_CANVAS_MOVE_DOWN_KEYS} />
          </DropdownMenuItem>
        ) : null}
        {hasParent ? (
          <DropdownMenuItem onSelect={() => onAction(DASHBOARD_DESIGN_ACTIONS.SELECT_PARENT)}>
            <ArrowElbowLeftUp aria-hidden />
            <span className="min-w-0 flex-1 truncate">{DASHBOARD_DESIGN_CANVAS_PARENT()}</span>
            <DropdownMenuShortcut keys={DASHBOARD_DESIGN_CANVAS_PARENT_KEYS} />
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant={DROPDOWN_MENU_ITEM_VARIANTS.DESTRUCTIVE}
          onSelect={() => onAction(DASHBOARD_DESIGN_ACTIONS.REMOVE)}
        >
          <Trash aria-hidden />
          <span className="min-w-0 flex-1 truncate">{DASHBOARD_DESIGN_CANVAS_REMOVE()}</span>
          <DropdownMenuShortcut keys={DASHBOARD_DESIGN_CANVAS_REMOVE_KEYS} />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
