import { DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS } from '@/constants/dashboard-design-panels-inspector'
import { designCodeNear } from '@/lib/dashboard-design-code'
import type { DashboardDesignCodeNoteProps } from '@/types/interfaces/dashboard-design-panels'
import { FIELD_ERROR_COMPACT_CLASS } from '@repo/ui/constants/ui'
import { cn } from '@repo/ui/lib/utils'

export function DashboardDesignCodeNote({
  text,
  max,
  fault,
  hint,
  className,
}: DashboardDesignCodeNoteProps) {
  const near = designCodeNear(text, max)

  if (fault) {
    return (
      <span role="alert" className={cn(FIELD_ERROR_COMPACT_CLASS, className)}>
        {fault}
      </span>
    )
  }
  if (!near && !hint) return null
  return (
    <span className={cn(DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS, className)}>
      {near ? (hint ? `${near}. ${hint}` : near) : hint}
    </span>
  )
}
