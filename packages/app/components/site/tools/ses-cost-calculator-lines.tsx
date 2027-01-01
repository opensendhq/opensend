import { SES_COST_LINE_CLASS } from '@/constants/site-tool-ses-cost-calculator'
import { sesAmount, sesLineSum, sesLineTitle } from '@/lib/ses-cost-text'
import type { SesCostCalculatorBillProps } from '@/types/interfaces/site-tool-ses-cost-calculator'
import { m } from '@repo/messages/paraglide/messages'
import { AnimatedNumber } from '@repo/ui/components/animated-number'

export function SesCostCalculatorLines({ bill, usage }: SesCostCalculatorBillProps) {
  return (
    <ul aria-label={m['site.tools.sesCostCalculator.linesLabel']()} className="divide-y border-y">
      {bill.lines.map((line) => (
        <li key={line.id} className={SES_COST_LINE_CLASS}>
          <span className="text-foreground min-w-0">{sesLineTitle(line.id)}</span>
          <span className="text-foreground text-right tabular-nums">
            <AnimatedNumber value={sesAmount(line.amount)} />
          </span>
          <span className="text-muted-foreground col-span-2 min-w-0 break-words text-[13px] tabular-nums">
            {sesLineSum(line, bill.way, usage)}
          </span>
        </li>
      ))}
    </ul>
  )
}
