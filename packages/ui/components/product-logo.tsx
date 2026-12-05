import {
  PRODUCT_LOGO_LETTERS_PATH,
  PRODUCT_LOGO_VIEWBOX,
  PRODUCT_MARK_PATH,
} from '#ui/constants/product-logo'
import { FEATURE_TONES } from '#ui/constants/tones'
import { cn } from '#ui/lib/utils'
import type { ProductLogoProps } from '#ui/types/interfaces/product-logo'

export function ProductLogo({ className, label, mono = false }: ProductLogoProps) {
  return (
    <svg
      viewBox={PRODUCT_LOGO_VIEWBOX}
      fill="currentColor"
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn('h-6 w-auto shrink-0', className)}
    >
      <path
        data-tone={mono ? undefined : FEATURE_TONES.BLUE}
        className={mono ? undefined : 'fill-tone'}
        d={PRODUCT_MARK_PATH}
      />
      <path d={PRODUCT_LOGO_LETTERS_PATH} />
    </svg>
  )
}
