import type { BrandMarkProps } from '#ui/types/interfaces/ui'
import { cn } from '#ui/lib/utils'
import { APP_NAME } from '@repo/api/constants/app-config'
import { APP_MARK_COLOR, APP_MARK_PATH, APP_MARK_VIEWBOX } from '@repo/api/constants/app-logo'

export function AppMark({ className, mono = false, label = APP_NAME }: BrandMarkProps) {
  return (
    <svg
      viewBox={APP_MARK_VIEWBOX}
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn(mono && 'fill-current', className)}
    >
      <path d={APP_MARK_PATH} fill={mono ? undefined : APP_MARK_COLOR} />
    </svg>
  )
}
