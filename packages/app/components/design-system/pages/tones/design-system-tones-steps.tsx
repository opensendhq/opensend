import {
  DESIGN_SYSTEM_TONES_STEP_DEFAULT,
  DESIGN_SYSTEM_TONES_STEP_MS,
  DESIGN_SYSTEM_TONES_STEPS,
  DESIGN_SYSTEM_TONES_STEPS_HELD_NOTE,
  DESIGN_SYSTEM_TONES_STEPS_LABEL,
  DESIGN_SYSTEM_TONES_STEPS_NOTE,
  DESIGN_SYSTEM_TONES_STEPS_PAUSE,
  DESIGN_SYSTEM_TONES_STEPS_PLAY,
  DESIGN_SYSTEM_TONES_STEPS_PLAYING_NOTE,
} from '@/constants/design-system-tones'
import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DESIGN_SYSTEM_SITE_BLEED_CLASS } from '@/constants/design-system-site'
import { FEATURE_TONES, STEP_LIST_SIZES } from '@repo/ui/constants/tones'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { StepList } from '@repo/ui/components/step-list'
import { Button } from '@repo/ui/components/button'
import { Pause, Play } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@repo/ui/lib/utils'

export function DesignSystemTonesSteps() {
  const frame = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(frame)
  const [step, setStep] = useState(DESIGN_SYSTEM_TONES_STEP_DEFAULT)
  const [on, setOn] = useState(true)
  const playing = alive && on

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => {
      const at = DESIGN_SYSTEM_TONES_STEPS.findIndex((item) => item.id === step)
      const next = DESIGN_SYSTEM_TONES_STEPS[(at + 1) % DESIGN_SYSTEM_TONES_STEPS.length]
      setStep(next?.id ?? step)
    }, DESIGN_SYSTEM_TONES_STEP_MS)
    return () => clearTimeout(timer)
  }, [playing, step])

  return (
    <>
      <DesignSystemExample
        title="Step list"
        uses={['step-list']}
        note="<StepList items value onValueChange label playing duration tone size>"
        bodyClassName={cn(
          'grid items-stretch gap-0 p-0 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]',
          DESIGN_SYSTEM_SITE_BLEED_CLASS,
        )}
      >
        <div ref={frame} className="grid min-w-0">
          <StepList
            items={DESIGN_SYSTEM_TONES_STEPS}
            value={step}
            onValueChange={setStep}
            label={DESIGN_SYSTEM_TONES_STEPS_LABEL}
            playing={playing}
            duration={DESIGN_SYSTEM_TONES_STEP_MS}
            tone={FEATURE_TONES.GREEN}
            className="bg-background"
          />
        </div>
        <div className="flex flex-col items-start gap-3 border-t p-6 lg:border-l lg:border-t-0">
          <p className="text-muted-foreground text-sm leading-5">
            {DESIGN_SYSTEM_TONES_STEPS_NOTE}
          </p>
          <Button type="button" variant="outline" size="sm" onClick={() => setOn(!on)}>
            {on ? <Pause /> : <Play />}
            {on ? DESIGN_SYSTEM_TONES_STEPS_PAUSE : DESIGN_SYSTEM_TONES_STEPS_PLAY}
          </Button>
          <p className="text-muted-foreground text-support leading-5">
            {playing ? DESIGN_SYSTEM_TONES_STEPS_PLAYING_NOTE : DESIGN_SYSTEM_TONES_STEPS_HELD_NOTE}
          </p>
        </div>
      </DesignSystemExample>
      <DesignSystemExample
        title="Step list, compact"
        uses={['step-list']}
        note="size={STEP_LIST_SIZES.COMPACT}, for a list inside a page of the docs"
        bodyClassName="p-0"
      >
        <StepList
          items={DESIGN_SYSTEM_TONES_STEPS}
          value={step}
          onValueChange={setStep}
          label={DESIGN_SYSTEM_TONES_STEPS_LABEL}
          tone={FEATURE_TONES.BLUE}
          size={STEP_LIST_SIZES.COMPACT}
          className="bg-background"
        />
      </DesignSystemExample>
    </>
  )
}
