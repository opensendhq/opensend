import type {
  DashboardDesignCanvasHintBox,
  DashboardDesignCanvasPositions,
} from '@/types/interfaces/dashboard-design-canvas'

export type DashboardDesignCanvasPosition =
  DashboardDesignCanvasPositions[keyof DashboardDesignCanvasPositions]

export type DashboardDesignCanvasHint = DashboardDesignCanvasHintBox | null
