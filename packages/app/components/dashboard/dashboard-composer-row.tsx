import type { DashboardComposerRowProps } from '@/types/interfaces/dashboard-composer'
import { Label } from '@repo/ui/components/label'

export function DashboardComposerRow({
  label,
  htmlFor,
  trailing,
  children,
}: DashboardComposerRowProps) {
  return (
    <div className="flex items-start gap-3 py-1.5">
      <Label
        htmlFor={htmlFor}
        className="text-muted-foreground flex h-8 w-14 shrink-0 items-center font-normal"
      >
        {label}
      </Label>
      <div className="flex min-h-8 min-w-0 flex-1 items-center">{children}</div>
      {trailing ? <div className="flex h-8 shrink-0 items-center gap-1">{trailing}</div> : null}
    </div>
  )
}
