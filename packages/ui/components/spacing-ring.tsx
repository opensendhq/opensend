import { BOX_SIDE_LABEL, BOX_SIDE_ORDER, SPACING_RING_VARIANTS } from '#ui/constants/ui'
import { LinkSimple, LinkSimpleBreak } from '@phosphor-icons/react'
import { ScrubValue } from '#ui/components/scrub-value'
import { replaceSide } from '#ui/lib/css-values'
import { Hint } from '#ui/components/hint'
import { m } from '@repo/messages/paraglide/messages'
import { cva } from 'class-variance-authority'
import { cn } from '#ui/lib/utils'
import { useState } from 'react'
import type { SpacingRingProps } from '#ui/types/interfaces/ui'

const spacingRingVariants = cva(
  'relative grid grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] grid-rows-[1.75rem_auto_1.75rem] items-center justify-items-center rounded-lg border',
  {
    variants: {
      variant: {
        [SPACING_RING_VARIANTS.OUTER]: 'bg-muted/40 border-dashed',
        [SPACING_RING_VARIANTS.INNER]: 'bg-background',
      },
    },
    defaultVariants: { variant: SPACING_RING_VARIANTS.INNER },
  },
)

export function SpacingRing({
  label,
  sides,
  onSides,
  variant,
  keywords,
  min,
  children,
}: SpacingRingProps) {
  const [linked, setLinked] = useState(() => sides.every((side) => side === sides[0]))
  const labels = BOX_SIDE_LABEL()

  const setSide = (index: number, next: string | undefined) =>
    onSides(linked ? [next, next, next, next] : replaceSide(sides, index, next))

  const cell = (index: number) => {
    const side = BOX_SIDE_ORDER[index]
    return side ? (
      <ScrubValue
        value={sides[index]}
        onChange={(next) => setSide(index, next)}
        keywords={keywords}
        min={min}
        aria-label={labels[side]}
      />
    ) : null
  }

  return (
    <div role="group" aria-label={label} className={cn(spacingRingVariants({ variant }))}>
      <span className="text-muted-foreground pointer-events-none absolute left-2 top-1.5 max-w-[calc(50%-1.5rem)] truncate text-[9.5px] font-medium uppercase leading-none tracking-wide">
        {label}
      </span>
      <Hint label={linked ? m['app.blockInspector.unlinkSides']() : m['app.blockInspector.linkSides']()}>
        <button
          type="button"
          aria-pressed={linked}
          aria-label={linked ? m['app.blockInspector.unlinkSides']() : m['app.blockInspector.linkSides']()}
          className="text-muted-foreground hover:text-foreground aria-pressed:text-foreground absolute right-1 top-1 flex size-5 items-center justify-center rounded hover:bg-[var(--glass-fill)]"
          onClick={() => setLinked(!linked)}
        >
          {linked ? <LinkSimple className="size-3" /> : <LinkSimpleBreak className="size-3" />}
        </button>
      </Hint>
      <span />
      {cell(0)}
      <span />
      {cell(3)}
      <div className="w-full min-w-0 py-0.5">{children}</div>
      {cell(1)}
      <span />
      {cell(2)}
      <span />
    </div>
  )
}
