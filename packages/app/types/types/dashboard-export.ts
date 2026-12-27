import type {
  DashboardExportPage,
  DashboardExportWindow,
} from '@/types/interfaces/dashboard-export'

export type DashboardExportAsk = (window: DashboardExportWindow) => Promise<DashboardExportPage>
