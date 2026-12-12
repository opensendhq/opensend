import {
  DASHBOARD_STARTER_LOOK_CLASS,
  DASHBOARD_STARTER_LOOK_SHEET_CLASS,
  DASHBOARD_STARTER_LOOK_WAITING_CLASS,
  DASHBOARD_STARTER_STYLE_LABELS,
  starterLookTitle,
} from '@/constants/dashboard-starters'
import { useDashboardStarter } from '@/hooks/use-dashboard-starter'
import type { DashboardStarterLookProps } from '@/types/interfaces/dashboard-starters'
import { DASHBOARD_STARTER_STYLE_DESCRIPTIONS } from '@repo/api/constants/dashboard-starter-kit'
import { EmailThumb } from '@repo/ui/components/email-thumb'
import { Hint } from '@repo/ui/components/hint'
import { useEffect, useMemo } from 'react'

export function DashboardStarterLook({
  starter,
  style,
  selected,
  disabled,
  onPick,
  want,
}: DashboardStarterLookProps) {
  const key = useMemo(() => ({ id: starter.id, style }), [starter.id, style])
  const preview = useDashboardStarter(key)
  const label = DASHBOARD_STARTER_STYLE_LABELS[style]?.()
  const drawn = preview.data?.style === style ? preview.data.html : null

  useEffect(() => want(key, selected), [key, selected, want])

  return (
    <Hint
      label={
        <span className="flex max-w-56 flex-col">
          <span>{label}</span>
          <span className="opacity-70">{DASHBOARD_STARTER_STYLE_DESCRIPTIONS[style]}</span>
        </span>
      }
    >
      <button
        type="button"
        aria-label={starterLookTitle(starter.name, label)}
        aria-pressed={selected}
        disabled={disabled}
        onClick={() => onPick(style)}
        className={DASHBOARD_STARTER_LOOK_CLASS}
      >
        {drawn ? (
          <EmailThumb
            html={drawn}
            title={starterLookTitle(starter.name, label)}
            className={DASHBOARD_STARTER_LOOK_SHEET_CLASS}
          />
        ) : (
          <span aria-hidden className={DASHBOARD_STARTER_LOOK_WAITING_CLASS} />
        )}
      </button>
    </Hint>
  )
}
