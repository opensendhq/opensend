import { PRODUCT_MARK_PATH, PRODUCT_MARK_VIEWBOX } from '#ui/constants/product-logo'
import { FEATURE_TONES } from '#ui/constants/tones'
import { cn } from '#ui/lib/utils'
import type { ProductLogoProps } from '#ui/types/interfaces/product-logo'

export function ProductMark({ className, label, mono = false }: ProductLogoProps) {
  return (
    <svg
      viewBox={PRODUCT_MARK_VIEWBOX}
      data-tone={mono ? undefined : FEATURE_TONES.BLUE}
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn('h-5 w-auto shrink-0', mono ? 'fill-current' : 'fill-tone', className)}
    >
      <path d={PRODUCT_MARK_PATH} />
    </svg>
  )
}
