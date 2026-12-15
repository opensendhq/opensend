import { DASHBOARD_LIMIT_IDS, DASHBOARD_USAGE_FIELD } from '#api/constants/dashboard'
import type { DashboardStoragePhases } from '#api/types/interfaces/dashboard-storage'

export const DASHBOARD_STORAGE_PHASES: DashboardStoragePhases = {
  IMAGES: 'images',
  INBOUND: 'inbound',
}

export const DASHBOARD_WORKSPACE_PICTURE_ENTRY: string = 'workspace-picture'

export const DASHBOARD_STORAGE_FIELD: string = `${DASHBOARD_USAGE_FIELD}.${DASHBOARD_LIMIT_IDS.STORAGE}`

export const DASHBOARD_STORAGE_MEASURE_ID: string = 'storage'

export const DASHBOARD_STORAGE_MEASURE_MS: number = 20_000

export const DASHBOARD_STORAGE_MEASURE_STEPS: number = 50

export const DASHBOARD_STORAGE_IMAGES_PER_STEP: number = 200

export const DASHBOARD_STORAGE_INBOUND_PER_STEP: number = 20
