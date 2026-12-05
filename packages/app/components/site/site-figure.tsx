import { HOMEPAGE_FIGURE_TITLE_CLASS } from '@/constants/homepage'
import { SITE_FIGURE_PAD_CLASS } from '@/constants/site'
import type { SiteFigureProps } from '@/types/interfaces/site'
import { FigureStage } from '@repo/ui/components/figure-stage'
import { Reveal } from '@repo/ui/components/reveal'

export function SiteFigure({ lead, rest, className, children }: SiteFigureProps) {
  return (
    <FigureStage className={className}>
      <Reveal className={SITE_FIGURE_PAD_CLASS}>
        {lead ? (
          <h3 className={HOMEPAGE_FIGURE_TITLE_CLASS}>
            <span className="text-foreground">{lead}</span> {rest}
          </h3>
        ) : null}
        {children}
      </Reveal>
    </FigureStage>
  )
}
