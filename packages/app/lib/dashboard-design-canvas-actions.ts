import { DASHBOARD_DESIGN_ACTIONS } from '@/constants/dashboard-design'
import { designIsLegal, designPlanAction } from '@/lib/dashboard-design'
import { designCanvasRemoveElements } from '@/lib/dashboard-design-canvas'
import type { DashboardDesignCanvasActionContext } from '@/types/interfaces/dashboard-design-canvas'
import type { DashboardDesignAction } from '@/types/types/dashboard-design'

export const designCanvasApply = (
  context: DashboardDesignCanvasActionContext,
  id: string,
  action: DashboardDesignAction,
  root: ShadowRoot | null,
) => {
  const plan = designPlanAction(context.body, id, action)
  if (!plan) return
  if (plan.body && !designIsLegal(plan.body)) return
  if (plan.body) context.onChange(plan.body, id)
  if (plan.select !== undefined) context.onSelect(plan.select)
  if (root && plan.body && action === DASHBOARD_DESIGN_ACTIONS.REMOVE) {
    designCanvasRemoveElements(root, id)
  }
}
