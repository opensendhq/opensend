import {
  DASHBOARD_DESIGN_DRAG_MOVE,
  DASHBOARD_DESIGN_DRAG_NEW,
} from '@/constants/dashboard-design'
import type { DashboardDesignBlock } from '@repo/api/types/interfaces/dashboard-design'

let carried: DashboardDesignBlock | null = null

export const designDragNew = (transfer: DataTransfer | null, block: DashboardDesignBlock) => {
  carried = block
  if (!transfer) return
  transfer.setData(DASHBOARD_DESIGN_DRAG_NEW, block.id)
  transfer.effectAllowed = 'copy'
}

export const designDragMove = (transfer: DataTransfer | null, id: string) => {
  carried = null
  if (!transfer) return
  transfer.setData(DASHBOARD_DESIGN_DRAG_MOVE, id)
  transfer.effectAllowed = 'move'
}

export const designDragCarried = (): DashboardDesignBlock | null => carried

export const designDragEnd = () => {
  carried = null
}

export const designDragIsNew = (transfer: DataTransfer | null): boolean =>
  Boolean(transfer?.types.includes(DASHBOARD_DESIGN_DRAG_NEW))

export const designDragIsMove = (transfer: DataTransfer | null): boolean =>
  Boolean(transfer?.types.includes(DASHBOARD_DESIGN_DRAG_MOVE))
