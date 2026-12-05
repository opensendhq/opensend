import type { BrandMarkProps } from '#ui/types/interfaces/ui'
import { cn } from '#ui/lib/utils'
import { APP_NAME } from '@repo/api/constants/app-config'
import {
  APP_LOGO_NAME_PATH,
  APP_LOGO_VIEWBOX,
  APP_MARK_COLOR,
  APP_MARK_PATH,
} from '@repo/api/constants/app-logo'

export function AppLogo({ className, mono = false, label = APP_NAME }: BrandMarkProps) {
  return (
    <svg
      viewBox={APP_LOGO_VIEWBOX}
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn('w-auto shrink-0 fill-current', className)}
    >
      <path d={APP_MARK_PATH} fill={mono ? undefined : APP_MARK_COLOR} />
      <path d={APP_LOGO_NAME_PATH} />
    </svg>
  )
}
