import { dashboardLimitValue } from '@/lib/dashboard-format'
import type { DashboardSettingsUsageRowProps } from '@/types/interfaces/dashboard-settings'
import { m } from '@repo/messages/paraglide/messages'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { Badge } from '@repo/ui/components/badge'
import { IconTile } from '@repo/ui/components/icon-tile'
import { UsageMeter } from '@repo/ui/components/usage-meter'
import { SETTINGS_ROW_CLASS } from '@repo/ui/constants/settings'
import { TIMELINE_TONES, USAGE_WARN_SHARE } from '@repo/ui/constants/shell'

export function DashboardSettingsUsageRow({ meter }: DashboardSettingsUsageRowProps) {
  const share = meter.limit ? meter.used / meter.limit : 0
  const full = share >= 1 && !meter.goesOn
  const extra = meter.goesOn && meter.limit !== null ? Math.max(0, meter.used - meter.limit) : 0
  const tone = full
    ? TIMELINE_TONES.DANGER
    : share >= USAGE_WARN_SHARE
      ? TIMELINE_TONES.WARNING
      : TIMELINE_TONES.NEUTRAL

  return (
    <div className={SETTINGS_ROW_CLASS}>
      <IconTile icon={meter.icon} tone={tone} />
      <UsageMeter
        label={meter.label}
        used={meter.used}
        limit={meter.limit}
        goesOn={meter.goesOn}
        caption={meter.caption}
        format={meter.format}
        className="min-w-0 flex-1 basis-56"
      />
      <Badge variant={tone} className="w-24 justify-center max-sm:hidden">
        {meter.limit === null ? (
          m['dashboard.settingsUsageRow.noLimit']()
        ) : full ? (
          m['dashboard.settingsUsageRow.atTheLimit']()
        ) : (
          <AnimatedNumber
            value={
              extra > 0
                ? m['dashboard.settingsUsageRow.extra']({
                    count: dashboardLimitValue(meter.id, extra),
                  })
                : m['dashboard.settingsUsageRow.used']({ value: Math.round(share * 100) })
            }
          />
        )}
      </Badge>
    </div>
  )
}
