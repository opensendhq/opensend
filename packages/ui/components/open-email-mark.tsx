import {
  OPEN_EMAIL_MARK_BACK_GRADIENT,
  OPEN_EMAIL_MARK_BACK_PATH,
  OPEN_EMAIL_MARK_FRONT_GRADIENT,
  OPEN_EMAIL_MARK_FRONT_PATH,
  OPEN_EMAIL_MARK_GRADIENTS,
  OPEN_EMAIL_MARK_SHADE_GRADIENT,
  OPEN_EMAIL_MARK_VIEWBOX,
} from '#ui/constants/open-email-mark'
import { cn } from '#ui/lib/utils'
import type { BrandGradient, BrandMarkProps } from '#ui/types/interfaces/ui'
import { useId } from 'react'

const paintOf = (scope: string, gradient: BrandGradient): string =>
  `url(#${scope}${gradient.id})`

export function OpenEmailMark({ className, mono = false, label = '' }: BrandMarkProps) {
  const scope = useId()

  if (mono) {
    return (
      <svg
        viewBox={OPEN_EMAIL_MARK_VIEWBOX}
        role={label ? 'img' : undefined}
        aria-label={label || undefined}
        aria-hidden={label ? undefined : true}
        className={cn('fill-current', className)}
      >
        <path d={OPEN_EMAIL_MARK_BACK_PATH} className="opacity-55" />
        <path d={OPEN_EMAIL_MARK_FRONT_PATH} />
      </svg>
    )
  }

  return (
    <svg
      viewBox={OPEN_EMAIL_MARK_VIEWBOX}
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn('isolate', className)}
    >
      <defs>
        {OPEN_EMAIL_MARK_GRADIENTS.map((gradient) => (
          <linearGradient
            key={gradient.id}
            id={`${scope}${gradient.id}`}
            gradientUnits="userSpaceOnUse"
            x1={gradient.x1}
            y1={gradient.y1}
            x2={gradient.x2}
            y2={gradient.y2}
          >
            {gradient.stops.map((stop) => (
              <stop key={stop.offset} offset={stop.offset} stopColor={stop.color} />
            ))}
          </linearGradient>
        ))}
      </defs>
      <path d={OPEN_EMAIL_MARK_BACK_PATH} fill={paintOf(scope, OPEN_EMAIL_MARK_BACK_GRADIENT)} />
      <path d={OPEN_EMAIL_MARK_FRONT_PATH} fill={paintOf(scope, OPEN_EMAIL_MARK_FRONT_GRADIENT)} />
      <g className="opacity-50 mix-blend-darken">
        <path
          d={OPEN_EMAIL_MARK_BACK_PATH}
          fill={paintOf(scope, OPEN_EMAIL_MARK_SHADE_GRADIENT)}
          className="mix-blend-hard-light"
        />
      </g>
    </svg>
  )
}
