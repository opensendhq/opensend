import { PixelLoader } from '#ui/components/pixel-loader'
import { cn } from '#ui/lib/utils'
import type { SpinnerProps } from '#ui/types/interfaces/ui'

export const Spinner = ({ size, className }: SpinnerProps) => (
  <PixelLoader
    className={cn(size === undefined ? 'size-6' : null, className)}
    style={size === undefined ? undefined : { width: size, height: size }}
  />
)
