import type { DashboardRowMenuProps } from '@/types/interfaces/dashboard-live'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { RowActions } from '@repo/ui/components/row-actions'
import { DROPDOWN_MENU_ITEM_VARIANTS } from '@repo/ui/constants/ui'

export function DashboardRowMenu({ label, actions }: DashboardRowMenuProps) {
  return (
    <RowActions label={label} always contentClassName="w-48">
      {actions.map((action) => (
        <MenuActionItem
          key={action.id}
          icon={action.icon}
          label={action.label}
          keys={action.keys}
          reason={action.reason}
          variant={action.destructive ? DROPDOWN_MENU_ITEM_VARIANTS.DESTRUCTIVE : undefined}
          onSelect={action.onSelect}
        />
      ))}
    </RowActions>
  )
}
