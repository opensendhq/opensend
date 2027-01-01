import { planPaidOf, planPriceOf } from '@/lib/dashboard-prices'
import type { DashboardPlanPriceProps } from '@/types/interfaces/dashboard-billing'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { Badge } from '@repo/ui/components/badge'

export function DashboardPlanPrice({ plan, interval }: DashboardPlanPriceProps) {
  const paid = planPaidOf(plan, interval)

  return (
    <>
      <Badge variant="neutral">
        <AnimatedNumber value={planPriceOf(plan, interval)} />
      </Badge>
      {paid ? <span className="text-muted-foreground text-xs font-normal">{paid}</span> : null}
    </>
  )
}
