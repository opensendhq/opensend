import type { DashboardAutomationDesignDialogProps } from '@/types/interfaces/dashboard-automation-editor'
import type { LateLoad, LatePart } from '@repo/ui/types/types/lib'
import { lazyChunk } from '@repo/ui/lib/lazy-chunk'

export const DASHBOARD_AUTOMATION_DESIGN_LOAD: LateLoad<
  DashboardAutomationDesignDialogProps
> = () =>
  import('@/components/dashboard/dashboard-automation-design-dialog').then((module) => ({
    default: module.DashboardAutomationDesignDialog,
  }))

export const DASHBOARD_AUTOMATION_DESIGN_DIALOG: LatePart<DashboardAutomationDesignDialogProps> =
  lazyChunk(DASHBOARD_AUTOMATION_DESIGN_LOAD)
