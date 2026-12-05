import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DESIGN_SYSTEM_TEXT_STEADY } from '@/constants/design-system-text'
import { Button } from '@repo/ui/components/button'
import { SteadyText } from '@repo/ui/components/steady-text'
import { useState } from 'react'

export function DesignSystemTextSteady() {
  const [index, setIndex] = useState(0)
  const text = DESIGN_SYSTEM_TEXT_STEADY[index % DESIGN_SYSTEM_TEXT_STEADY.length]

  return (
    <DesignSystemExample
      title="Steady text"
      uses={['steady-text']}
      note="<SteadyText sizers> a slot as large as the largest text it can show"
      bodyClassName="grid items-start gap-6 md:grid-cols-2"
    >
      <div className="grid gap-2">
        <p className="text-muted-foreground text-support leading-5">With SteadyText</p>
        <div className="bg-background rounded-lg border p-3">
          <SteadyText sizers={DESIGN_SYSTEM_TEXT_STEADY} className="text-sm leading-6">
            {text}
          </SteadyText>
          <p className="text-muted-foreground mt-2 border-t pt-2 text-xs leading-5">
            This line never moves.
          </p>
        </div>
      </div>
      <div className="grid gap-2">
        <p className="text-muted-foreground text-support leading-5">Plain text</p>
        <div className="bg-background rounded-lg border p-3">
          <p className="text-sm leading-6">{text}</p>
          <p className="text-muted-foreground mt-2 border-t pt-2 text-xs leading-5">
            This line moves with the text above it.
          </p>
        </div>
      </div>
      <div className="md:col-span-2">
        <Button type="button" variant="outline" size="sm" onClick={() => setIndex(index + 1)}>
          Next text
        </Button>
      </div>
    </DesignSystemExample>
  )
}
