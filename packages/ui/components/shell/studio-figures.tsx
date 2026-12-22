import { AnimatedNumber } from '#ui/components/animated-number'
import { Hint } from '#ui/components/hint'
import { STUDIO_FIGURES_CLASS, STUDIO_FIGURE_CLASS } from '#ui/constants/shell'
import { cn } from '#ui/lib/utils'
import type { StudioFiguresProps } from '#ui/types/interfaces/shell'

export function StudioFigures({
  figures,
  'aria-label': ariaLabel,
  className,
}: StudioFiguresProps) {
  return (
    <dl aria-label={ariaLabel} className={cn(STUDIO_FIGURES_CLASS, className)}>
      {figures.map((figure) => (
        <Hint key={figure.id} label={figure.detail}>
          <div tabIndex={figure.detail ? 0 : undefined} className={STUDIO_FIGURE_CLASS}>
            <dt className="text-muted-foreground text-caption">{figure.label}</dt>
            <dd className="text-foreground text-support font-medium tabular-nums">
              <AnimatedNumber value={figure.value} />
            </dd>
          </div>
        </Hint>
      ))}
    </dl>
  )
}
