import type { Icon } from '@phosphor-icons/react'
import type { DashboardDesignKind } from '@repo/api/types/types/dashboard-design'

export interface DesignSystemEditorCanvasWidths {
  DESKTOP: 'desktop'
  PHONE: 'phone'
}

export interface DesignSystemEditorCanvasChip {
  id: string
  label: string
  icon: Icon
  kind: DashboardDesignKind
  columns?: number
}
