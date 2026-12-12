import {
  DASHBOARD_STARTER_BAR_CLASS,
  DASHBOARD_STARTER_ICON_CLASS,
  DASHBOARD_STARTER_LOADING_CLASS,
  DASHBOARD_STARTER_NO_PREVIEW,
  DASHBOARD_STARTER_NO_PREVIEW_CLASS,
  DASHBOARD_STARTER_OPTION_CLASS,
  DASHBOARD_STARTER_PULSE_CLASS,
  DASHBOARD_STARTER_SHORT_BAR_CLASS,
  starterPreviewTitle,
} from '@/constants/dashboard-starters'
import { useDashboardStarter } from '@/hooks/use-dashboard-starter'
import type { DashboardStarterCardProps } from '@/types/interfaces/dashboard-starters'
import { ImageBroken } from '@phosphor-icons/react'
import { EmailThumb } from '@repo/ui/components/email-thumb'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { ThumbCard } from '@repo/ui/components/thumb-card'
import { EMPTY_SLOT_SIZES } from '@repo/ui/constants/ui'
import { useInView } from '@repo/ui/hooks/use-in-view'
import { useEffect, useMemo } from 'react'

export function DashboardStarterCard({
  entry,
  optionId,
  selected,
  style,
  onPick,
  want,
}: DashboardStarterCardProps) {
  const { ref, inView } = useInView()
  const { starter, icon: Glyph } = entry
  const key = useMemo(
    () => (starter ? { id: starter.id, style: style ?? starter.defaultStyle } : null),
    [starter, style],
  )
  const preview = useDashboardStarter(key)

  useEffect(() => {
    if (!key || !inView) return
    return want(key, selected)
  }, [inView, key, selected, want])

  if (!Glyph && !starter) {
    return (
      <div aria-hidden className={DASHBOARD_STARTER_LOADING_CLASS}>
        <ThumbCard
          title={<span className={DASHBOARD_STARTER_SHORT_BAR_CLASS} />}
          detail={<span className={DASHBOARD_STARTER_BAR_CLASS} />}
        >
          <EmailThumb />
        </ThumbCard>
      </div>
    )
  }

  return (
    <div
      ref={ref}
      id={optionId}
      role="option"
      aria-selected={selected}
      onClick={() => onPick(entry.id)}
      className={DASHBOARD_STARTER_OPTION_CLASS}
    >
      <ThumbCard title={entry.name} detail={entry.description} selected={selected}>
        {Glyph ? (
          <span className={DASHBOARD_STARTER_ICON_CLASS}>
            <Glyph className="size-5" />
          </span>
        ) : preview.data ? (
          <EmailThumb html={preview.data.html} title={starterPreviewTitle(entry.name)} />
        ) : preview.isError ? (
          <EmptySlot
            size={EMPTY_SLOT_SIZES.MENU}
            icon={ImageBroken}
            title={DASHBOARD_STARTER_NO_PREVIEW()}
            className={DASHBOARD_STARTER_NO_PREVIEW_CLASS}
          />
        ) : (
          <EmailThumb className={DASHBOARD_STARTER_PULSE_CLASS} />
        )}
      </ThumbCard>
    </div>
  )
}
