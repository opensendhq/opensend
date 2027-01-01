import type { SesCostCalculatorSumProps } from '@/types/interfaces/site-tool-ses-cost-calculator'
import { AnimatedNumber } from '@repo/ui/components/animated-number'

export function SesCostCalculatorSum({ label, value }: SesCostCalculatorSumProps) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-foreground font-medium tabular-nums">
        <AnimatedNumber value={value} />
      </dd>
    </div>
  )
}
