import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_TEXT_REVEAL_DISTANCE,
  DESIGN_SYSTEM_TEXT_REVEAL_STAGGER,
  DESIGN_SYSTEM_TEXT_REVEALS,
} from '@/constants/design-system-text'
import { ArrowCounterClockwise } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { Reveal } from '@repo/ui/components/reveal'
import { useState } from 'react'

export function DesignSystemTextMotion() {
  const [revealing, setRevealing] = useState(0)

  return (
    <>
      
      
      <DesignSystemExample
        title="Reveal"
        uses={['reveal']}
        note="<Reveal from index stagger distance> plays when it scrolls into view"
        bodyClassName="grid gap-4 p-6"
      >
        <div key={revealing} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {DESIGN_SYSTEM_TEXT_REVEALS.map(({ from, label }, index) => (
            <Reveal
              key={from}
              from={from}
              index={index}
              stagger={DESIGN_SYSTEM_TEXT_REVEAL_STAGGER}
              distance={DESIGN_SYSTEM_TEXT_REVEAL_DISTANCE}
              className="bg-background rounded-lg border px-4 py-5"
            >
              <p className="text-sm font-medium">{label}</p>
              <p className="text-muted-foreground mt-1 font-mono text-xs">
                from=&quot;{from}&quot;
              </p>
            </Reveal>
          ))}
        </div>
        <div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-demo="reveal-again"
            onClick={() => setRevealing(revealing + 1)}
          >
            <ArrowCounterClockwise />
            Play it again
          </Button>
        </div>
      </DesignSystemExample>
    </>
  )
}
