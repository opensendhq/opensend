import {
  SCROLL_FADE_AREA_CLASS,
  SCROLL_FADE_REACHED_CLASS,
  SCROLL_FADE_X_AREA_CLASS,
} from '#ui/constants/ui'
import { useScrollEdges } from '#ui/hooks/use-scroll-edges'
import { cn } from '#ui/lib/utils'
import type { ScrollFadeProps } from '#ui/types/interfaces/ui'
import { useComposedRefs } from 'radix-ui/internal'

export function ScrollFade({
  horizontal = false,
  reached,
  className,
  children,
  ref,
  ...props
}: ScrollFadeProps) {
  const edges = useScrollEdges()
  const held = useComposedRefs<HTMLDivElement>(edges.ref, ref)
  const scrolls = edges.above || edges.below || edges.left || edges.right
  const byKeyboard = Boolean(reached) && scrolls

  return (
    <div
      ref={held}
      data-fade-top={(!horizontal && edges.above) || undefined}
      data-fade-bottom={(!horizontal && edges.below) || undefined}
      data-fade-left={(horizontal && edges.left) || undefined}
      data-fade-right={(horizontal && edges.right) || undefined}
      role={byKeyboard ? 'group' : undefined}
      aria-label={byKeyboard ? reached : undefined}
      tabIndex={byKeyboard ? 0 : undefined}
      className={cn(
        horizontal ? SCROLL_FADE_X_AREA_CLASS : SCROLL_FADE_AREA_CLASS,
        reached && SCROLL_FADE_REACHED_CLASS,
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
