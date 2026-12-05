import { SPACING_MARGIN_KEYWORDS, SPACING_RING_VARIANTS } from '#ui/constants/ui'
import { SpacingRing } from '#ui/components/spacing-ring'
import { cn } from '#ui/lib/utils'
import type { SpacingBoxProps } from '#ui/types/interfaces/ui'

export function SpacingBox({
  padding,
  onPadding,
  paddingLabel,
  margin,
  onMargin,
  marginLabel,
  className,
}: SpacingBoxProps) {
  const inner = (
    <SpacingRing
      label={paddingLabel}
      sides={padding}
      onSides={onPadding}
      variant={SPACING_RING_VARIANTS.INNER}
      min={0}
    >
      <div className="bg-muted/60 border-input mx-auto h-5 w-full rounded border border-dashed" />
    </SpacingRing>
  )

  if (!margin || !onMargin) return <div className={cn('w-full', className)}>{inner}</div>

  return (
    <div className={cn('w-full', className)}>
      <SpacingRing
        label={marginLabel ?? ''}
        sides={margin}
        onSides={onMargin}
        variant={SPACING_RING_VARIANTS.OUTER}
        keywords={SPACING_MARGIN_KEYWORDS}
      >
        {inner}
      </SpacingRing>
    </div>
  )
}
