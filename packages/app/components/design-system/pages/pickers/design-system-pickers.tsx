import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DesignSystemDateFields } from '@/components/design-system/pages/pickers/design-system-date-fields'
import { DesignSystemSenderList } from '@/components/design-system/pages/pickers/design-system-sender-list'
import { DESIGN_SYSTEM_INPUT_SIZES } from '@/constants/design-system'
import {
  DESIGN_SYSTEM_PICKERS_COUNTRIES,
  DESIGN_SYSTEM_PICKERS_COUNTRY,
  DESIGN_SYSTEM_PICKERS_EVENTS,
  DESIGN_SYSTEM_PICKERS_INK,
} from '@/constants/design-system-pickers'
import { ColorPicker } from '@repo/ui/components/color-picker'
import { Label } from '@repo/ui/components/label'
import { SearchSelect } from '@repo/ui/components/search-select'
import { SELECT_ANY_TEXT } from '@repo/ui/constants/select'
import { useState } from 'react'

export function DesignSystemPickers() {
  const [ink, setInk] = useState(DESIGN_SYSTEM_PICKERS_INK)
  const [country, setCountry] = useState(DESIGN_SYSTEM_PICKERS_COUNTRY)
  const [billing, setBilling] = useState('')
  const [event, setEvent] = useState('')

  return (
    <>
      <DesignSystemExample
        title="Date and time fields" uses={['date-time-fields']}
        note="<DateField min max clearable compact> · <TimeField timeFormat> · <ChoiceField options>"
        bodyClassName="grid items-end gap-4 md:grid-cols-3"
      >
        <DesignSystemDateFields />
      </DesignSystemExample>
      <DesignSystemExample
        title="Colour picker" uses={['color-picker']}
        note="<ColorPicker value onChange>"
        bodyClassName="items-start gap-6"
      >
        <div className="bg-popover w-60 rounded-lg border p-3">
          <ColorPicker value={ink} onChange={setInk} />
        </div>
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="size-10 rounded-lg border"
            style={{ backgroundColor: ink }}
          />
          <span className="grid gap-0.5">
            <span className="text-muted-foreground text-support leading-5">Picked</span>
            <code className="font-mono text-support">{ink}</code>
          </span>
        </div>
      </DesignSystemExample>
      <DesignSystemExample
        title="Search select" uses={['search-select']}
        note="<SearchSelect options custom size disabled> · the search shows from eight options"
        bodyClassName="grid items-end gap-4 md:grid-cols-3"
      >
        {DESIGN_SYSTEM_INPUT_SIZES.map(({ size, label }) => (
          <div key={size} className="grid gap-2">
            <Label htmlFor={`design-system-pickers-country-${size}`}>{label}</Label>
            <SearchSelect
              id={`design-system-pickers-country-${size}`}
              size={size}
              value={country}
              options={DESIGN_SYSTEM_PICKERS_COUNTRIES}
              placeholder="Pick a country"
              ariaLabel="Country"
              className="w-full"
              onChange={setCountry}
            />
          </div>
        ))}
        <div className="grid gap-2">
          <Label htmlFor="design-system-pickers-billing">Nothing picked yet</Label>
          <SearchSelect
            id="design-system-pickers-billing"
            value={billing}
            options={DESIGN_SYSTEM_PICKERS_COUNTRIES}
            placeholder="Pick a billing country"
            ariaLabel="Billing country"
            className="w-full"
            onChange={setBilling}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="design-system-pickers-event">A list, or a value of your own</Label>
          <SearchSelect
            id="design-system-pickers-event"
            value={event}
            options={DESIGN_SYSTEM_PICKERS_EVENTS}
            placeholder="Pick or type an event"
            ariaLabel="Event"
            custom={SELECT_ANY_TEXT}
            className="w-full"
            onChange={setEvent}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="design-system-pickers-locked">Disabled</Label>
          <SearchSelect
            id="design-system-pickers-locked"
            value={country}
            options={DESIGN_SYSTEM_PICKERS_COUNTRIES}
            placeholder="Pick a country"
            ariaLabel="Country, set by your plan"
            className="w-full"
            disabled
            onChange={setCountry}
          />
        </div>
      </DesignSystemExample>
      <DesignSystemExample
        title="Search list" uses={['search-list']}
        note="<SearchList sections itemKey haystacks isDisabled renderItem>"
        bodyClassName="items-start gap-6"
      >
        <DesignSystemSenderList />
      </DesignSystemExample>
    </>
  )
}
