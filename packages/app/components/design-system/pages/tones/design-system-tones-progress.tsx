import {
  DESIGN_SYSTEM_TONES_PROGRESS_FULL,
  DESIGN_SYSTEM_TONES_PROGRESS_HEAD,
  DESIGN_SYSTEM_TONES_PROGRESS_LABEL,
  DESIGN_SYSTEM_TONES_PROGRESS_LINE,
  DESIGN_SYSTEM_TONES_PROGRESS_START,
} from '@/constants/design-system-tones'
import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { PixelProgress } from '@repo/ui/components/pixel-progress'
import { createShareValue } from '@repo/ui/lib/share-value'
import { Slider } from '@repo/ui/components/slider'
import { useState } from 'react'

export function DesignSystemTonesProgress() {
  const [share] = useState(() =>
    createShareValue(DESIGN_SYSTEM_TONES_PROGRESS_START / DESIGN_SYSTEM_TONES_PROGRESS_FULL),
  )

  return (
    <DesignSystemExample
      title="Pixel progress"
      uses={['pixel-progress']}
      note="<PixelProgress share> · under the header of a page to read, as wide as the window"
      bodyClassName="grid items-stretch gap-5"
    >
      <div className="bg-background overflow-hidden rounded-xl border">
        <p className="border-b px-5 py-3 text-sm font-medium">
          {DESIGN_SYSTEM_TONES_PROGRESS_HEAD}
        </p>
        <div className="relative">
          <PixelProgress share={share} className="left-0 w-full" />
          <p className="text-muted-foreground px-5 py-6 text-sm leading-5">
            {DESIGN_SYSTEM_TONES_PROGRESS_LINE}
          </p>
        </div>
      </div>
      <Slider
        thumbLabel={DESIGN_SYSTEM_TONES_PROGRESS_LABEL}
        defaultValue={[DESIGN_SYSTEM_TONES_PROGRESS_START]}
        max={DESIGN_SYSTEM_TONES_PROGRESS_FULL}
        onValueChange={([value]) => share.set((value ?? 0) / DESIGN_SYSTEM_TONES_PROGRESS_FULL)}
        className="max-w-sm"
      />
    </DesignSystemExample>
  )
}
