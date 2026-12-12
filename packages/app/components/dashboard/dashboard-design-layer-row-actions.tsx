import { DASHBOARD_DESIGN_ACTIONS } from '@/constants/dashboard-design'
import {
  DASHBOARD_DESIGN_ACTION_ADD_COLUMN,
  DASHBOARD_DESIGN_ACTION_DUPLICATE,
  DASHBOARD_DESIGN_ACTION_MOVE_DOWN,
  DASHBOARD_DESIGN_ACTION_MOVE_UP,
  DASHBOARD_DESIGN_ACTION_REMOVE,
  DASHBOARD_DESIGN_ACTION_SELECT_PARENT,
  DASHBOARD_DESIGN_COLUMN_KINDS,
  DASHBOARD_DESIGN_FIRST_ALREADY,
  DASHBOARD_DESIGN_LAST_ALREADY,
  DASHBOARD_DESIGN_LAYER_ACTIONS,
  DASHBOARD_DESIGN_LAYER_MENU_ITEM_CLASS,
  DASHBOARD_DESIGN_NO_PARENT,
} from '@/constants/dashboard-design-panels'
import type { DashboardDesignLayerRowActionsProps } from '@/types/interfaces/dashboard-design-panels'
import {
  ArrowDown,
  ArrowElbowLeftUp,
  ArrowUp,
  ColumnsPlusRight,
  CopySimple,
  Trash,
} from '@phosphor-icons/react'
import { DropdownMenuSeparator } from '@repo/ui/components/dropdown-menu'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { RowActions } from '@repo/ui/components/row-actions'
import { DROPDOWN_MENU_ITEM_VARIANTS } from '@repo/ui/constants/ui'

export function DashboardDesignLayerRowActions({
  row,
  onAction,
  onAddColumn,
}: DashboardDesignLayerRowActionsProps) {
  return (
    <RowActions label={DASHBOARD_DESIGN_LAYER_ACTIONS()} contentClassName="w-44" always>
      {DASHBOARD_DESIGN_COLUMN_KINDS.includes(row.block.kind) ? (
        <MenuActionItem
          icon={ColumnsPlusRight}
          label={DASHBOARD_DESIGN_ACTION_ADD_COLUMN()}
          className={DASHBOARD_DESIGN_LAYER_MENU_ITEM_CLASS}
          onSelect={onAddColumn}
        />
      ) : null}
      <MenuActionItem
        icon={CopySimple}
        label={DASHBOARD_DESIGN_ACTION_DUPLICATE()}
        className={DASHBOARD_DESIGN_LAYER_MENU_ITEM_CLASS}
        onSelect={() => onAction(DASHBOARD_DESIGN_ACTIONS.DUPLICATE)}
      />
      <MenuActionItem
        icon={ArrowUp}
        label={DASHBOARD_DESIGN_ACTION_MOVE_UP()}
        reason={row.index > 0 ? null : DASHBOARD_DESIGN_FIRST_ALREADY()}
        className={DASHBOARD_DESIGN_LAYER_MENU_ITEM_CLASS}
        onSelect={() => onAction(DASHBOARD_DESIGN_ACTIONS.MOVE_UP)}
      />
      <MenuActionItem
        icon={ArrowDown}
        label={DASHBOARD_DESIGN_ACTION_MOVE_DOWN()}
        reason={row.index < row.count - 1 ? null : DASHBOARD_DESIGN_LAST_ALREADY()}
        className={DASHBOARD_DESIGN_LAYER_MENU_ITEM_CLASS}
        onSelect={() => onAction(DASHBOARD_DESIGN_ACTIONS.MOVE_DOWN)}
      />
      <MenuActionItem
        icon={ArrowElbowLeftUp}
        label={DASHBOARD_DESIGN_ACTION_SELECT_PARENT()}
        reason={row.depth > 0 ? null : DASHBOARD_DESIGN_NO_PARENT()}
        className={DASHBOARD_DESIGN_LAYER_MENU_ITEM_CLASS}
        onSelect={() => onAction(DASHBOARD_DESIGN_ACTIONS.SELECT_PARENT)}
      />
      <DropdownMenuSeparator />
      <MenuActionItem
        icon={Trash}
        variant={DROPDOWN_MENU_ITEM_VARIANTS.DESTRUCTIVE}
        label={DASHBOARD_DESIGN_ACTION_REMOVE()}
        className={DASHBOARD_DESIGN_LAYER_MENU_ITEM_CLASS}
        onSelect={() => onAction(DASHBOARD_DESIGN_ACTIONS.REMOVE)}
      />
    </RowActions>
  )
}
