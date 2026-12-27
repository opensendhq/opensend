import type {
  DashboardPlanGateProps,
  DashboardWelcomeProps,
  DashboardWorkspaceArrivingProps,
  DashboardWorkspaceCreateDialogProps,
} from '@/types/interfaces/dashboard-workspace'
import type { DashboardTwoFactorGateProps } from '@/types/interfaces/dashboard-two-factor'
import type { DashboardAskProps } from '@/types/interfaces/design-system-ask'
import type { ChunkLoad, LateLoad, LatePart } from '@repo/ui/types/types/lib'
import type { SiteOfflineProps } from '@/types/interfaces/site'
import { lazyChunk, lazyPart } from '@repo/ui/lib/lazy-chunk'

export const DASHBOARD_TWO_FACTOR_GATE: LatePart<DashboardTwoFactorGateProps> = lazyChunk(() =>
  import('@/components/dashboard/dashboard-two-factor-gate').then((module) => ({
    default: module.DashboardTwoFactorGate,
  })),
)

export const DASHBOARD_PLAN_GATE: LatePart<DashboardPlanGateProps> = lazyChunk(() =>
  import('@/components/dashboard/dashboard-plan-gate').then((module) => ({
    default: module.DashboardPlanGate,
  })),
)

export const DASHBOARD_WELCOME: LatePart<DashboardWelcomeProps> = lazyChunk(() =>
  import('@/components/dashboard/dashboard-welcome').then((module) => ({
    default: module.DashboardWelcome,
  })),
)

export const DASHBOARD_WORKSPACE_ARRIVING: LatePart<DashboardWorkspaceArrivingProps> = lazyChunk(
  () =>
    import('@/components/dashboard/dashboard-workspace-arriving').then((module) => ({
      default: module.DashboardWorkspaceArriving,
    })),
)

export const DASHBOARD_WORKSPACE_CREATE: LatePart<DashboardWorkspaceCreateDialogProps> = lazyChunk(
  () =>
    import('@/components/dashboard/dashboard-workspace-create-dialog').then((module) => ({
      default: module.DashboardWorkspaceCreateDialog,
    })),
)

export const DASHBOARD_OFFLINE: LatePart<SiteOfflineProps> = lazyPart(() =>
  import('@/components/site/site-offline').then((module) => ({
    default: module.SiteOffline,
  })),
)

const loadAsk: LateLoad<DashboardAskProps> = () =>
  import('@/components/dashboard/dashboard-ask').then((module) => ({
    default: module.DashboardAsk,
  }))

export const DASHBOARD_ASK_PANEL: LatePart<DashboardAskProps> = lazyChunk(loadAsk)

export const DASHBOARD_WARM_LOADS: ChunkLoad[] = [loadAsk]
