import {
  DASHBOARD_DESIGN_INSPECTOR_LABEL_CLASS,
  DASHBOARD_DESIGN_INSPECTOR_ROW_CLASS,
} from '@/constants/dashboard-design-panels-inspector'
import type { DashboardDesignInspectorRowProps } from '@/types/interfaces/dashboard-design-panels'

export function DashboardDesignInspectorRow({ label, children }: DashboardDesignInspectorRowProps) {
  return (
    <div className={DASHBOARD_DESIGN_INSPECTOR_ROW_CLASS}>
      <span className={DASHBOARD_DESIGN_INSPECTOR_LABEL_CLASS}>{label}</span>
      <div className="flex min-w-0 items-center">{children}</div>
    </div>
  )
}
