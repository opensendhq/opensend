import { AnimatedNumber } from '#ui/components/animated-number'
import { Progress } from '#ui/components/progress'
import { USAGE_WARN_SHARE } from '#ui/constants/shell'
import { PROGRESS_TONES } from '#ui/constants/ui'
import { cn } from '#ui/lib/utils'
import type { UsageMeterProps } from '#ui/types/interfaces/shell'
import { getLocale } from '@repo/messages/paraglide/runtime'

export function UsageMeter({
  label,
  used,
  limit,
  goesOn = false,
  caption,
  format,
  className,
}: UsageMeterProps) {
  const locale = getLocale()
  const show = format ?? ((value: number) => value.toLocaleString(locale))
  const share = limit ? used / limit : 0
  const tone =
    share >= 1 && !goesOn
      ? PROGRESS_TONES.ERROR
      : share >= USAGE_WARN_SHARE
        ? PROGRESS_TONES.WARN
        : PROGRESS_TONES.DEFAULT

  return (
    <div className={cn('grid gap-1.5', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-support leading-5">
        <span className="text-foreground min-w-0 font-medium">{label}</span>
        <span className="text-muted-foreground shrink-0 font-mono text-xs tabular-nums">
          <AnimatedNumber
            value={limit === null ? show(used) : `${show(used)} / ${show(limit)}`}
          />
        </span>
      </div>
      {limit === null ? null : (
        <Progress value={share * 100} tone={tone} size="sm" aria-label={label} />
      )}
      {caption ? <p className="text-muted-foreground text-xs leading-4">{caption}</p> : null}
    </div>
  )
}
