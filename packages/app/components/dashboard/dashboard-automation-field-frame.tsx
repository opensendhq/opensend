import type { DashboardAutomationFieldFrameProps } from '@/types/interfaces/dashboard-automation-editor'
import { Label } from '@repo/ui/components/label'

export function DashboardAutomationFieldFrame({
  label,
  hint,
  htmlFor,
  children,
}: DashboardAutomationFieldFrameProps) {
  return (
    <div className="grid min-w-0 gap-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint ? <p className="text-muted-foreground text-xs leading-snug">{hint}</p> : null}
    </div>
  )
}
