import { LanguageMark } from '#ui/components/docs/language-mark'
import {
  TONE_TAG_BRAND_CLASS,
  TONE_TAG_FACE_CLASSES,
  TONE_TAG_SHAPE_CLASS,
  TONE_TAG_SIZES,
  TONE_TAG_TILE_CLASSES,
} from '#ui/constants/tones'
import { cn } from '#ui/lib/utils'
import type { ToneTagProps } from '#ui/types/interfaces/tones'

export function ToneTag({
  icon: Icon,
  brand,
  plain = false,
  tone,
  size = TONE_TAG_SIZES.MD,
  tilted = false,
  className,
  children,
}: ToneTagProps) {
  return (
    <span
      data-tone={tone}
      className={cn(
        'relative inline-flex select-none pb-[3px] align-middle',
        tilted && '-rotate-3',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn('bg-tone-edge absolute inset-x-0 bottom-0 top-[3px]', TONE_TAG_SHAPE_CLASS)}
      />
      <span className={cn('bg-tone-edge relative flex p-[2px] pr-[3px]', TONE_TAG_SHAPE_CLASS)}>
        <span
          className={cn(
            'bg-card text-foreground flex items-center whitespace-nowrap font-semibold leading-6 tracking-[-0.01em]',
            TONE_TAG_SHAPE_CLASS,
            TONE_TAG_FACE_CLASSES[size],
          )}
        >
          <span
            aria-hidden
            className={cn(
              'bg-tone text-tone-on flex shrink-0 items-center justify-center',
              TONE_TAG_TILE_CLASSES[size],
              (brand || plain) && TONE_TAG_BRAND_CLASS,
            )}
          >
            {brand ? <LanguageMark language={brand} /> : Icon ? <Icon weight="bold" /> : null}
          </span>
          {children}
        </span>
      </span>
    </span>
  )
}
