import {
  SITE_STEP_CYCLE_MS,
  SITE_STEPS_CLASS,
  SITE_STEPS_FIGURE_CLASS,
  SITE_STEPS_HELD_CLASS,
  SITE_STEPS_REVERSED_CLASS,
  SITE_STEPS_STAGE_CLASS,
} from '@/constants/site'
import type { SiteStepsProps } from '@/types/interfaces/site'
import { FigureStage } from '@repo/ui/components/figure-stage'
import { StepList } from '@repo/ui/components/step-list'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { useTallest } from '@repo/ui/hooks/use-tallest'
import { cn } from '@repo/ui/lib/utils'
import { useRef, useState } from 'react'

export function SiteSteps({
  steps,
  label,
  figures,
  tallest,
  reversed = false,
  cycleMs = SITE_STEP_CYCLE_MS,
  className,
}: SiteStepsProps) {
  const stage = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(stage)
  const minHeight = useTallest(stage)
  const [chosen, setChosen] = useState<string | null>(null)
  const cycling = alive && !chosen
  const turn = useCycle(steps.length, cycleMs, cycling)
  const open = chosen ?? steps[turn]?.id ?? steps[0]?.id ?? ''
  const held = [tallest ?? []].flat().filter((id) => id !== open)

  const list = (
    <StepList
      items={steps.map((step) => ({
        id: step.id,
        icon: step.icon,
        title: step.title(),
        description: step.line(),
      }))}
      value={open}
      onValueChange={setChosen}
      label={label}
      playing={cycling}
      duration={cycleMs}
      className="bg-background"
    />
  )

  const figure = (
    <FigureStage>
      <div
        ref={stage}
        onFocusCapture={() => setChosen(open)}
        style={minHeight ? { minHeight } : undefined}
        className={SITE_STEPS_STAGE_CLASS}
      >
        {held.map((id) => (
          <div key={id} aria-hidden inert className={SITE_STEPS_HELD_CLASS}>
            {figures[id]}
          </div>
        ))}
        <div className={SITE_STEPS_FIGURE_CLASS}>{figures[open]}</div>
      </div>
    </FigureStage>
  )

  return (
    <div className={cn(reversed ? SITE_STEPS_REVERSED_CLASS : SITE_STEPS_CLASS, className)}>
      {reversed ? figure : list}
      {reversed ? list : figure}
    </div>
  )
}
