import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import {
  DASHBOARD_DESIGN_TO_BLOCKS,
  DASHBOARD_DESIGN_TO_BLOCKS_ACTION,
  DASHBOARD_DESIGN_TO_HTML,
  DASHBOARD_DESIGN_TO_HTML_ACTION,
} from '@/constants/dashboard-design-studio'
import type { DashboardDesignConvertDialogProps } from '@/types/interfaces/dashboard-design'

export function DashboardDesignConvertDialog({
  open,
  onOpenChange,
  built,
  copy,
  busy,
  onConfirm,
}: DashboardDesignConvertDialogProps) {
  return (
    <DashboardRemoveDialog
      open={open}
      onOpenChange={onOpenChange}
      title={built ? DASHBOARD_DESIGN_TO_HTML() : DASHBOARD_DESIGN_TO_BLOCKS()}
      description={built ? copy.toHtmlDescription() : copy.toBlocksDescription()}
      actionLabel={built ? DASHBOARD_DESIGN_TO_HTML_ACTION() : DASHBOARD_DESIGN_TO_BLOCKS_ACTION()}
      busy={busy}
      onConfirm={onConfirm}
    />
  )
}
