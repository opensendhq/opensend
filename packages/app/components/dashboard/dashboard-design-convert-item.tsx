import {
  DASHBOARD_DESIGN_TO_BLOCKS,
  DASHBOARD_DESIGN_TO_HTML,
} from '@/constants/dashboard-design-studio'
import type { DashboardDesignConvertItemProps } from '@/types/interfaces/dashboard-design'
import { Code, SquaresFour } from '@phosphor-icons/react'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'

export function DashboardDesignConvertItem({ built, onSelect }: DashboardDesignConvertItemProps) {
  return (
    <MenuActionItem
      icon={built ? Code : SquaresFour}
      label={built ? DASHBOARD_DESIGN_TO_HTML() : DASHBOARD_DESIGN_TO_BLOCKS()}
      onSelect={onSelect}
    />
  )
}
