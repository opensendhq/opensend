import { DashboardStarterLook } from '@/components/dashboard/dashboard-starter-look'
import {
  DASHBOARD_STARTER_LOOKS_CLASS,
  DASHBOARD_STARTER_STYLE_CLASS,
  DASHBOARD_STARTER_STYLE_LABEL,
} from '@/constants/dashboard-starters'
import { useDashboardStarterPreviews } from '@/hooks/use-dashboard-starter-previews'
import type { DashboardStarterStyleChoiceProps } from '@/types/interfaces/dashboard-starters'
import { useId } from 'react'

export function DashboardStarterStyleChoice({
  starter,
  value,
  disabled,
  onValueChange,
}: DashboardStarterStyleChoiceProps) {
  const labelId = useId()
  const want = useDashboardStarterPreviews()

  return (
    <div className={DASHBOARD_STARTER_STYLE_CLASS}>
      <span id={labelId} className="text-muted-foreground text-support">
        {DASHBOARD_STARTER_STYLE_LABEL()}
      </span>
      <div role="group" aria-labelledby={labelId} className={DASHBOARD_STARTER_LOOKS_CLASS}>
        {starter.styles.map((style) => (
          <DashboardStarterLook
            key={style}
            starter={starter}
            style={style}
            selected={style === value}
            disabled={disabled}
            onPick={onValueChange}
            want={want}
          />
        ))}
      </div>
    </div>
  )
}
