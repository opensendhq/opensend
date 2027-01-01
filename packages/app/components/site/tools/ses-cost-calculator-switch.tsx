import type { SesCostCalculatorSwitchProps } from '@/types/interfaces/site-tool-ses-cost-calculator'
import { SwitchField } from '@repo/ui/components/switch-field'

export function SesCostCalculatorSwitch({ tool, face }: SesCostCalculatorSwitchProps) {
  return (
    <SwitchField
      label={face.label()}
      hint={face.hint()}
      checked={tool.switches[face.id]}
      onCheckedChange={(on) => tool.setSwitch(face.id, on)}
    />
  )
}
