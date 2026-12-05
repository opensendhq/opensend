import { PIXEL_LOADER_CELLS } from '#ui/constants/pixel'
import { cn } from '#ui/lib/utils'
import type { PixelLoaderProps } from '#ui/types/interfaces/pixel'

export function PixelLoader({ className, ...props }: PixelLoaderProps) {
  return (
    <span aria-hidden className={cn('pixel-loader size-4 shrink-0', className)} {...props}>
      {PIXEL_LOADER_CELLS.map((cell) => (
        <span key={cell} className="pixel-loader-cell" />
      ))}
    </span>
  )
}
