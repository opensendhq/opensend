import {
  DESIGN_SYSTEM_PICKERS_AFTERNOON,
  DESIGN_SYSTEM_PICKERS_LATEST_DATE,
  DESIGN_SYSTEM_PICKERS_REPEATS,
  DESIGN_SYSTEM_PICKERS_START_DATE,
  DESIGN_SYSTEM_PICKERS_START_TIME,
} from '@/constants/design-system-pickers'
import { TIME_FORMATS } from '@repo/api/constants/settings'
import { ChoiceField, DateField, TimeField } from '@repo/ui/components/date-time-fields'
import { Label } from '@repo/ui/components/label'
import { useState } from 'react'

export function DesignSystemDateFields() {
  const [startDate, setStartDate] = useState(DESIGN_SYSTEM_PICKERS_START_DATE)
  const [startTime, setStartTime] = useState(DESIGN_SYSTEM_PICKERS_START_TIME)
  const [endDate, setEndDate] = useState('')
  const [afternoon, setAfternoon] = useState(DESIGN_SYSTEM_PICKERS_AFTERNOON)
  const [repeat, setRepeat] = useState('')

  return (
    <>
      <div className="grid gap-2">
        <Label htmlFor="design-system-pickers-start-date">Starts</Label>
        <DateField id="design-system-pickers-start-date" value={startDate} onChange={setStartDate} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="design-system-pickers-start-time">Time</Label>
        <TimeField id="design-system-pickers-start-time" value={startTime} onChange={setStartTime} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="design-system-pickers-repeat">Repeats</Label>
        <ChoiceField
          id="design-system-pickers-repeat"
          value={repeat}
          options={DESIGN_SYSTEM_PICKERS_REPEATS}
          onChange={setRepeat}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="design-system-pickers-end-date">Ends, with a first and a last day</Label>
        <DateField
          id="design-system-pickers-end-date"
          value={endDate}
          min={startDate}
          max={DESIGN_SYSTEM_PICKERS_LATEST_DATE}
          placeholder="No end date"
          clearable
          onChange={setEndDate}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="design-system-pickers-afternoon">Time, 12 hour clock</Label>
        <TimeField
          id="design-system-pickers-afternoon"
          value={afternoon}
          timeFormat={TIME_FORMATS.H12}
          onChange={setAfternoon}
        />
      </div>
      <div className="grid gap-2">
        <Label>Compact</Label>
        <div className="grid grid-cols-2 gap-2">
          <DateField value={startDate} compact onChange={setStartDate} />
          <TimeField value={startTime} compact onChange={setStartTime} />
        </div>
      </div>
      <div className="grid gap-2">
        <Label>Disabled</Label>
        <div className="grid grid-cols-2 gap-2">
          <DateField value={startDate} disabled onChange={setStartDate} />
          <TimeField value={startTime} disabled onChange={setStartTime} />
        </div>
      </div>
    </>
  )
}
