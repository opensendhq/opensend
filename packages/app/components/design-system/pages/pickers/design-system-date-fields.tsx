import {
  DESIGN_SYSTEM_PICKERS_LATEST_DATE,
  DESIGN_SYSTEM_PICKERS_START_DATE,
} from '@/constants/design-system-pickers'
import { DateField } from '@repo/ui/components/date-time-fields'
import { Label } from '@repo/ui/components/label'
import { useState } from 'react'

export function DesignSystemDateFields() {
  const [startDate, setStartDate] = useState(DESIGN_SYSTEM_PICKERS_START_DATE)
  const [endDate, setEndDate] = useState('')

  return (
    <>
      <div className="grid gap-2">
        <Label htmlFor="design-system-pickers-start-date">Starts</Label>
        <DateField id="design-system-pickers-start-date" value={startDate} onChange={setStartDate} />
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
        <Label>Compact</Label>
        <DateField value={startDate} compact onChange={setStartDate} />
      </div>
      <div className="grid gap-2">
        <Label>Disabled</Label>
        <DateField value={startDate} disabled onChange={setStartDate} />
      </div>
    </>
  )
}
