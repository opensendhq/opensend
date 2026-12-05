import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_COUNTER_START,
  DESIGN_SYSTEM_COUNTER_STEP,
  DESIGN_SYSTEM_NOTICES,
  DESIGN_SYSTEM_PROGRESS,
  DESIGN_SYSTEM_SCORES,
} from '@/constants/design-system'
import { Info, Plus } from '@phosphor-icons/react'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { Button } from '@repo/ui/components/button'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { Notice } from '@repo/ui/components/notice'
import { Progress } from '@repo/ui/components/progress'
import { SaveIndicator } from '@repo/ui/components/save-indicator'
import { ScoreRing } from '@repo/ui/components/score-ring'
import { Skeleton } from '@repo/ui/components/skeleton'
import { Spinner } from '@repo/ui/components/spinner'
import { TextShimmer } from '@repo/ui/components/text-shimmer'
import { SAVE_INDICATOR_STATES } from '@repo/ui/constants/save-indicator'
import { useState } from 'react'

export function DesignSystemFeedback() {
  const [count, setCount] = useState(DESIGN_SYSTEM_COUNTER_START)

  return (
    <>
      <DesignSystemExample title="Notice" uses={['notice']} note="<Notice tone>" bodyClassName="grid gap-3">
        {DESIGN_SYSTEM_NOTICES.map(({ tone, text }) => (
          <Notice key={tone} tone={tone} icon={Info}>
            {text}
          </Notice>
        ))}
      </DesignSystemExample>
      <DesignSystemExample
        title="Progress" uses={['progress']}
        note="<Progress value tone>"
        bodyClassName="grid gap-5 md:grid-cols-2"
      >
        {DESIGN_SYSTEM_PROGRESS.map(({ label, value, tone }) => (
          <div key={label} className="grid gap-2">
            <div className="flex items-baseline justify-between text-sm">
              <span>{label}</span>
              <span className="text-muted-foreground font-mono text-xs tabular-nums">{value}%</span>
            </div>
            <Progress value={value} tone={tone} aria-label={label} />
          </div>
        ))}
        <div className="grid gap-2">
          <span className="text-sm">Importing</span>
          <Progress value={null} aria-label="Importing" />
        </div>
        <div className="grid gap-2">
          <span className="text-sm">Small</span>
          <Progress value={54} size="sm" aria-label="Small" />
        </div>
      </DesignSystemExample>
      <DesignSystemExample title="Loading" uses={['spinner', 'skeleton', 'text-shimmer', 'save-indicator']}>
        <Spinner size={14} />
        <Spinner />
        <Spinner size={28} />
        <TextShimmer className="text-sm">Writing a reply</TextShimmer>
        <div className="flex items-center gap-3">
          <Skeleton className="size-9 rounded-full" />
          <div className="grid gap-1.5">
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
        <SaveIndicator state={SAVE_INDICATOR_STATES.SAVING} hint="Saving your changes" />
        <SaveIndicator state={SAVE_INDICATOR_STATES.SAVED} hint="Every change is saved" />
        <SaveIndicator
          state={SAVE_INDICATOR_STATES.FAILED}
          hint="The last change did not save"
          onRetry={() => undefined}
        />
      </DesignSystemExample>
      
      <DesignSystemExample title="Figures" uses={['animated-number', 'score-ring']}>
        <div className="flex items-center gap-4">
          <AnimatedNumber
            value={count}
            className="text-[28px] font-semibold leading-9 tracking-[-0.02em]"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCount(count + DESIGN_SYSTEM_COUNTER_STEP)}
          >
            <Plus />
            Add sends
          </Button>
        </div>
        {DESIGN_SYSTEM_SCORES.map(({ value, tone, label }) => (
          <ScoreRing key={label} value={value} tone={tone} label={label}>
            {value}
          </ScoreRing>
        ))}
      </DesignSystemExample>
      <DesignSystemExample
        title="Empty states" uses={['empty-slot']}
        note="<EmptySlot tone size>"
        className="bg-background"
        bodyClassName="grid gap-4 p-4 lg:grid-cols-2"
      >
        <EmptySlot
          framed
          title="No emails yet"
          description="Send your first message."
          action={{ label: 'Send an email', onClick: () => undefined, icon: Plus }}
          secondaryAction={{ label: 'Read the guide', onClick: () => undefined }}
        />
        <div className="grid gap-4">
          <EmptySlot
            framed
            size="compact"
            tone="search"
            title="Nothing matches that search"
            description="Try a shorter word."
          />
          <EmptySlot
            framed
            size="compact"
            tone="error"
            title="The list did not load"
            description="The request failed. Try again."
            action={{ label: 'Try again', onClick: () => undefined }}
          />
        </div>
      </DesignSystemExample>
    </>
  )
}
