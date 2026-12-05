import { SCROLL_FADE_AREA_CLASS, SCROLL_FADE_X_AREA_CLASS } from '#ui/constants/ui'
import { useScrollEdges } from '#ui/hooks/use-scroll-edges'
import { cn } from '#ui/lib/utils'
import type { ScrollFadeProps } from '#ui/types/interfaces/ui'
import { useComposedRefs } from 'radix-ui/internal'

export function ScrollFade({
  horizontal = false,
  className,
  children,
  ref,
  ...props
}: ScrollFadeProps) {
  const edges = useScrollEdges()
  const held = useComposedRefs<HTMLDivElement>(edges.ref, ref)

  return (
    <div
      ref={held}
      data-fade-top={(!horizontal && edges.above) || undefined}
      data-fade-bottom={(!horizontal && edges.below) || undefined}
      data-fade-left={(horizontal && edges.left) || undefined}
      data-fade-right={(horizontal && edges.right) || undefined}
      className={cn(horizontal ? SCROLL_FADE_X_AREA_CLASS : SCROLL_FADE_AREA_CLASS, className)}
      {...props}
    >
      {children}
    </div>
  )
}
