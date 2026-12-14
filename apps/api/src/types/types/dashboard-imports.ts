import type {
  DashboardImportCount,
  DashboardImportCursor,
  DashboardImportRun,
  ResendConnectionTypes,
  ResendStepTypes,
} from '#api/types/interfaces/dashboard-imports'
import type { DashboardImportResource } from '#api/types/types/dashboard-sets'

export type DashboardImportReport = Record<DashboardImportResource, DashboardImportCount>

export type DashboardImportStep = (
  run: DashboardImportRun,
  cursor: DashboardImportCursor,
) => Promise<DashboardImportCursor | null>

export type ResendStepType = ResendStepTypes[keyof ResendStepTypes]

export type ResendConnectionType = ResendConnectionTypes[keyof ResendConnectionTypes]
