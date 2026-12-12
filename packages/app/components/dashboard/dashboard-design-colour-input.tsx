import {
  DASHBOARD_DESIGN_COLOUR_PROBLEM,
  DASHBOARD_DESIGN_SWATCHES_LABEL,
} from '@/constants/dashboard-design-panels-inspector'
import type { DashboardDesignColourInputProps } from '@/types/interfaces/dashboard-design-panels'
import { ColorInput } from '@repo/ui/components/color-input'
import { useState } from 'react'

export function DashboardDesignColourInput({
  value,
  label,
  placeholder,
  colours,
  takes,
  onChange,
}: DashboardDesignColourInputProps) {
  const [refused, setRefused] = useState(false)

  return (
    <ColorInput
      value={value}
      onChange={(next) => {
        const fine = next === undefined || takes(next)
        setRefused(!fine)
        if (fine) onChange(next)
      }}
      swatches={colours}
      swatchesLabel={DASHBOARD_DESIGN_SWATCHES_LABEL()}
      placeholder={placeholder}
      invalid={refused ? DASHBOARD_DESIGN_COLOUR_PROBLEM() : null}
      aria-label={label}
    />
  )
}
