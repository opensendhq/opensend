import {
  DASHBOARD_STUDIO_ROW_CLASS,
  DASHBOARD_STUDIO_ROW_LABEL_CLASS,
} from '@/constants/dashboard-studio'
import type { DashboardStudioRowProps } from '@/types/interfaces/dashboard-studio'
import { Label } from '@repo/ui/components/label'

export function DashboardStudioRow({ label, htmlFor, children }: DashboardStudioRowProps) {
  return (
    <div className={DASHBOARD_STUDIO_ROW_CLASS}>
      <Label htmlFor={htmlFor} className={DASHBOARD_STUDIO_ROW_LABEL_CLASS}>
        {label}
      </Label>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
