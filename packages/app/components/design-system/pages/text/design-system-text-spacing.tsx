import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_TEXT_BORDER,
  DESIGN_SYSTEM_TEXT_MARGIN,
  DESIGN_SYSTEM_TEXT_PADDING,
} from '@/constants/design-system-text'
import { SpacingBox } from '@repo/ui/components/spacing-box'
import { SpacingRing } from '@repo/ui/components/spacing-ring'
import { SPACING_RING_VARIANTS } from '@repo/ui/constants/ui'
import type { BoxSides } from '@repo/ui/types/types/ui'
import { useState } from 'react'

const cssSides = (sides: BoxSides): string => sides.map((side) => side ?? '0').join(' ')

export function DesignSystemTextSpacing() {
  const [padding, setPadding] = useState<BoxSides>(DESIGN_SYSTEM_TEXT_PADDING)
  const [margin, setMargin] = useState<BoxSides>(DESIGN_SYSTEM_TEXT_MARGIN)
  const [inset, setInset] = useState<BoxSides>(DESIGN_SYSTEM_TEXT_PADDING)
  const [border, setBorder] = useState<BoxSides>(DESIGN_SYSTEM_TEXT_BORDER)

  return (
    <DesignSystemExample
      title="Spacing"
      uses={['spacing-box', 'spacing-ring']}
      note="<SpacingBox padding margin> · <SpacingRing sides variant keywords min>"
      bodyClassName="grid items-start gap-6 lg:grid-cols-3"
    >
      <div className="grid gap-2">
        <p className="text-muted-foreground text-support leading-5">Margin and padding</p>
        <SpacingBox
          padding={padding}
          onPadding={setPadding}
          paddingLabel="Padding"
          margin={margin}
          onMargin={setMargin}
          marginLabel="Margin"
        />
        <div className="bg-background overflow-hidden rounded-lg border border-dashed">
          <div
            className="bg-muted w-fit rounded-md border-solid"
            style={{
              margin: cssSides(margin),
              padding: cssSides(padding),
              borderWidth: cssSides(border),
            }}
          >
            <div className="bg-card rounded border px-3 py-1.5 text-support leading-5">Block</div>
          </div>
        </div>
      </div>
      <div className="grid gap-2">
        <p className="text-muted-foreground text-support leading-5">Padding only</p>
        <SpacingBox padding={inset} onPadding={setInset} paddingLabel="Padding" />
        <p className="text-muted-foreground text-support leading-5">
          Drag a value sideways to scrub it, click it to type, or nudge it with the arrow keys. The
          link in the corner moves all four sides together.
        </p>
      </div>
      <div className="grid gap-2">
        <p className="text-muted-foreground text-support leading-5">A ring on its own</p>
        <SpacingRing
          label="Border"
          sides={border}
          onSides={setBorder}
          variant={SPACING_RING_VARIANTS.OUTER}
          min={0}
        >
          <p className="text-muted-foreground text-center text-xs">Any four sides</p>
        </SpacingRing>
        <p className="text-muted-foreground text-support leading-5">
          This one sets the border of the block on the left.
        </p>
      </div>
    </DesignSystemExample>
  )
}
