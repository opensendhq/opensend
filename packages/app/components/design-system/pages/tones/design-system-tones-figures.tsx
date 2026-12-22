import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DesignSystemTonesSteps } from '@/components/design-system/pages/tones/design-system-tones-steps'
import {
  DESIGN_SYSTEM_TONES_STAGES,
  DESIGN_SYSTEM_TONES_VIEW_DEFAULT,
  DESIGN_SYSTEM_TONES_VIEWS,
  DESIGN_SYSTEM_TONES_VIEWS_LABEL,
} from '@/constants/design-system-tones'
import { FigureStage } from '@repo/ui/components/figure-stage'
import { FigureTabs } from '@repo/ui/components/figure-tabs'
import { ToneTile } from '@repo/ui/components/tone-tile'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { useState } from 'react'

export function DesignSystemTonesFigures() {
  const [view, setView] = useState(DESIGN_SYSTEM_TONES_VIEW_DEFAULT)
  const shown = DESIGN_SYSTEM_TONES_VIEWS.find((item) => item.value === view)

  return (
    <>
      <DesignSystemExample
        title="Figure stage"
        uses={['figure-stage']}
        note="<FigureStage tone dotted plateClassName>"
        bodyClassName="grid items-stretch gap-4 md:grid-cols-2"
      >
        {DESIGN_SYSTEM_TONES_STAGES.map((stage) => (
          <figure key={stage.tone} className="grid min-w-0 gap-2.5">
            <FigureStage tone={stage.tone} dotted={stage.dotted}>
              <div className="flex min-w-0 flex-1 items-center justify-center px-6 pb-10 pt-14">
                <div className="bg-card rounded-surface flex w-full min-w-0 max-w-xs items-center gap-3 border p-4">
                  <ToneTile icon={stage.icon} />
                  <div className="grid min-w-0 gap-0.5">
                    <p className="truncate text-sm font-medium">{stage.title}</p>
                    <p className="text-muted-foreground text-support truncate leading-5">
                      {stage.detail}
                    </p>
                  </div>
                </div>
              </div>
            </FigureStage>
            <figcaption className="text-muted-foreground font-mono text-xs">
              {stage.caption}
            </figcaption>
          </figure>
        ))}
      </DesignSystemExample>
      <DesignSystemExample
        title="Figure tabs"
        uses={['figure-tabs']}
        note="<FigureTabs items value onValueChange tone rail aria-label>"
        bodyClassName="block p-0"
      >
        <FigureTabs
          items={DESIGN_SYSTEM_TONES_VIEWS}
          value={view}
          onValueChange={setView}
          tone={FEATURE_TONES.BLUE}
          aria-label={DESIGN_SYSTEM_TONES_VIEWS_LABEL}
          className="border-b"
        />
        <p className="text-muted-foreground px-6 py-5 text-sm leading-5">{shown?.detail}</p>
        <div className="border-t sm:grid sm:grid-cols-[12rem_minmax(0,1fr)]">
          <FigureTabs
            rail
            items={DESIGN_SYSTEM_TONES_VIEWS}
            value={view}
            onValueChange={setView}
            tone={FEATURE_TONES.BLUE}
            aria-label={DESIGN_SYSTEM_TONES_VIEWS_LABEL}
            className="max-sm:border-b sm:border-r"
          />
          <p className="text-muted-foreground px-6 py-5 text-sm leading-5">{shown?.detail}</p>
        </div>
      </DesignSystemExample>
      <DesignSystemTonesSteps />
    </>
  )
}
