import { HomepagePricingCard } from '@/components/homepage/homepage-pricing-card'
import { HOMEPAGE_SIGN_IN_PATH } from '@/constants/homepage'
import { HOMEPAGE_PRICING_VOLUMES } from '@/constants/homepage-pricing'
import {
  homepageMoney,
  homepagePlanCaption,
  homepagePlanCardLines,
  homepagePlanEstimate,
} from '@/lib/homepage-pricing'
import type { HomepagePricingPlansProps } from '@/types/interfaces/homepage-pricing'
import { APP_NAME } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import {
  DASHBOARD_PLAN_ORDER,
  DASHBOARD_PLANS,
  dashboardPlanFor,
  dashboardPlanPriceCents,
} from '@repo/api/constants/dashboard-plans'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Link } from 'react-router'

export function HomepagePricingPlans({ interval, emails }: HomepagePricingPlansProps) {
  const fitting = dashboardPlanFor(interval, emails)
  const hosted = m['homepage.pricing.estimateHosted']({ platform: APP_NAME })
  const estimates = [
    hosted,
    ...DASHBOARD_PLAN_ORDER.flatMap((id) =>
      HOMEPAGE_PRICING_VOLUMES.map((volume) =>
        homepagePlanEstimate(DASHBOARD_PLANS[id], interval, volume),
      ),
    ),
  ]

  return (
    <div className="bg-border grid gap-px sm:grid-cols-2 lg:grid-cols-4">
      <HomepagePricingCard
        name={m['homepage.pricing.selfHosted']()}
        price={m['homepage.pricing.free']()}
        caption={m['homepage.pricing.selfHostedLine']()}
        estimate={hosted}
        estimates={estimates}
        tag={m['homepage.pricing.fit']()}
        lines={[m['homepage.pricing.everything'](), m['homepage.pricing.ownLimits']()]}
      >
        <Button asChild variant="outline" className="w-full">
          <Link to={APP_PATHS.SELF_HOST} className="no-underline">
            {m['homepage.pricing.guide']()}
          </Link>
        </Button>
      </HomepagePricingCard>
      {DASHBOARD_PLAN_ORDER.map((id) => {
        const plan = DASHBOARD_PLANS[id]
        const fit = plan.id === fitting.id

        return (
          <HomepagePricingCard
            key={plan.id}
            name={plan.name}
            price={homepageMoney(dashboardPlanPriceCents(plan, interval))}
            caption={homepagePlanCaption(interval)}
            estimate={homepagePlanEstimate(plan, interval, emails)}
            estimates={estimates}
            lines={homepagePlanCardLines(plan)}
            tag={m['homepage.pricing.fit']()}
            fit={fit}
          >
            <Button asChild variant={fit ? undefined : 'outline'} className="w-full">
              <Link to={HOMEPAGE_SIGN_IN_PATH} className="no-underline">
                {m['homepage.nav.getStarted']()}
              </Link>
            </Button>
          </HomepagePricingCard>
        )
      })}
    </div>
  )
}
