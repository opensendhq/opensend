import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_FIELDS_ACCENT_START,
  DESIGN_SYSTEM_FIELDS_LABEL_COLOR_START,
  DESIGN_SYSTEM_FIELDS_LABEL_COLORS,
  DESIGN_SYSTEM_FIELDS_SCRUB_START,
  DESIGN_SYSTEM_FIELDS_SCRUBS,
  DESIGN_SYSTEM_FIELDS_SWATCHES,
} from '@/constants/design-system-fields'
import { ColorInput } from '@repo/ui/components/color-input'
import { ColorSwatch } from '@repo/ui/components/color-swatch'
import { Input } from '@repo/ui/components/input'
import { Label } from '@repo/ui/components/label'
import { RequiredMark } from '@repo/ui/components/required-mark'
import { ScrubValue } from '@repo/ui/components/scrub-value'
import { useState } from 'react'

export function DesignSystemFields() {
  const [accent, setAccent] = useState<string | undefined>(DESIGN_SYSTEM_FIELDS_ACCENT_START)
  const [fill, setFill] = useState<string | undefined>(undefined)
  const [labelColor, setLabelColor] = useState(DESIGN_SYSTEM_FIELDS_LABEL_COLOR_START)
  const [lengths, setLengths] = useState(DESIGN_SYSTEM_FIELDS_SCRUB_START)

  return (
    <>
      
      <DesignSystemExample
        title="Required mark" uses={['required-mark']}
        note="<RequiredMark>"
        bodyClassName="grid items-start gap-6 md:grid-cols-2"
      >
        <div>
          <div className="grid max-w-sm gap-4">
            <div className="grid gap-2">
              <Label htmlFor="design-system-fields-subject">
                Subject
                <RequiredMark />
              </Label>
              <Input id="design-system-fields-subject" placeholder="Welcome aboard" />
            </div>
            <div className="grid gap-1">
              <span className="text-muted-foreground text-xs">
                Preview text
                <RequiredMark />
              </span>
              <Input
                size="sm"
                aria-label="Preview text"
                placeholder="Your domain is ready to send"
              />
            </div>
          </div>
        </div>
        <div className="flex flex-col items-start gap-3 text-sm">
          
          
        </div>
      </DesignSystemExample>
      
      <DesignSystemExample
        title="Colour input and swatch" uses={['color-input', 'color-swatch']}
        note="<ColorInput value swatches swatchesLabel placeholder> · <ColorSwatch color selected disabled>"
        bodyClassName="items-start gap-8"
      >
        <div className="grid w-48 gap-2">
          <Label>Accent</Label>
          <ColorInput
            value={accent}
            swatches={DESIGN_SYSTEM_FIELDS_SWATCHES}
            swatchesLabel="Brand colours"
            aria-label="Accent"
            onChange={setAccent}
          />
        </div>
        <div className="grid w-48 gap-2">
          <Label>Background</Label>
          <ColorInput
            value={fill}
            placeholder="transparent"
            aria-label="Background"
            onChange={setFill}
          />
        </div>
        <div className="grid gap-2">
          <Label>Label colour</Label>
          <div className="flex h-8 flex-wrap items-center gap-1.5">
            {DESIGN_SYSTEM_FIELDS_LABEL_COLORS.map((color) => (
              <ColorSwatch
                key={color.value}
                color={color.value}
                label={color.label}
                selected={labelColor === color.value}
                disabled={color.disabled}
                onSelect={() => setLabelColor(color.value)}
              />
            ))}
          </div>
        </div>
      </DesignSystemExample>
      <DesignSystemExample
        title="Scrub value" uses={['scrub-value']}
        note="<ScrubValue value keywords min>"
        bodyClassName="grid items-start gap-4"
      >
        <div className="flex flex-wrap items-center gap-2">
          {DESIGN_SYSTEM_FIELDS_SCRUBS.map((entry) => (
            <span
              key={entry.id}
              className="bg-background flex h-8 items-center gap-1.5 rounded-lg border pl-2.5 pr-1 text-support"
            >
              <span className="text-muted-foreground">{entry.label}</span>
              <ScrubValue
                value={lengths[entry.id]}
                keywords={entry.keywords}
                min={entry.min}
                aria-label={entry.label}
                onChange={(next) => setLengths((current) => ({ ...current, [entry.id]: next }))}
              />
            </span>
          ))}
        </div>
        <p className="text-muted-foreground font-mono text-xs">
          {DESIGN_SYSTEM_FIELDS_SCRUBS.map(
            (entry) => `${entry.id}: ${lengths[entry.id] ?? 'unset'}`,
          ).join(' · ')}
        </p>
        <p className="text-muted-foreground text-support leading-5">
          Drag a value sideways, click it to type, or press the arrow keys. Backspace clears it.
        </p>
      </DesignSystemExample>
    </>
  )
}
