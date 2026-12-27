import type { DashboardRow } from '#api/types/interfaces/dashboard'
import type { DashboardStoragePhase } from '#api/types/types/dashboard-storage'

export interface DashboardStoragePhases {
  IMAGES: 'images'
  INBOUND: 'inbound'
}

export interface DashboardStoredFileRow extends DashboardRow {
  key: string
  size: number
}

export interface DashboardStorageMeasureRow extends DashboardRow {
  workspaces: string[]
  phase: DashboardStoragePhase
  after: string | null
  afterAt: number | null
  found: number
}

export interface DashboardStorageEntry {
  id: string
  key: string
  size: number
}

export interface DashboardStorageClaim {
  fits: boolean
  fresh: boolean
}

export interface DashboardStorageCursor {
  phase: DashboardStoragePhase
  after: string | null
  afterAt: number | null
  found: number
  done: boolean
}
