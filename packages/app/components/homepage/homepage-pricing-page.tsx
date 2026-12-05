import { HomepageClosing } from '@/components/homepage/homepage-closing'
import { HomepageDivider } from '@/components/homepage/homepage-divider'
import { HomepageFrame } from '@/components/homepage/homepage-frame'
import { HomepagePricingCompare } from '@/components/homepage/homepage-pricing-compare'
import { HomepagePricingHead } from '@/components/homepage/homepage-pricing-head'
import { HomepagePricingIncluded } from '@/components/homepage/homepage-pricing-included'
import { HomepagePricingPlans } from '@/components/homepage/homepage-pricing-plans'
import { HomepagePricingTable } from '@/components/homepage/homepage-pricing-table'
import { HomepagePricingVolume } from '@/components/homepage/homepage-pricing-volume'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HOMEPAGE_PRICING_START, HOMEPAGE_PRICING_VOLUMES } from '@/constants/homepage-pricing'
import { homepageFitLine, homepagePricingQuestions } from '@/lib/homepage-pricing'
import { DASHBOARD_BILLING_INTERVALS } from '@repo/api/constants/dashboard-sets'
import type { DashboardBillingInterval } from '@repo/api/types/types/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import { useState } from 'react'

export function HomepagePricingPage() {
  const [interval, setInterval] = useState<DashboardBillingInterval>(
    DASHBOARD_BILLING_INTERVALS.MONTH,
  )
  const [step, setStep] = useState(HOMEPAGE_PRICING_START)
  const emails = HOMEPAGE_PRICING_VOLUMES[step] ?? 0

  return (
    <HomepageFrame>
      <HomepageSection className="bg-border grid gap-px">
        <HomepagePricingHead interval={interval} onIntervalChange={setInterval} />
        <HomepagePricingVolume
          step={step}
          summary={homepageFitLine(interval, emails)}
          summaries={HOMEPAGE_PRICING_VOLUMES.map((volume) => homepageFitLine(interval, volume))}
          onStepChange={setStep}
        />
        <HomepagePricingCompare emails={emails} />
        <HomepagePricingPlans interval={interval} emails={emails} />
      </HomepageSection>
      <HomepageDivider />
      <HomepagePricingTable />
      <HomepagePricingIncluded />
      <HomepageQuestions
        lead={m['homepage.pricing.questionsLead']()}
        rest={m['homepage.pricing.questionsRest']()}
        items={homepagePricingQuestions()}
      />
      <HomepageClosing />
    </HomepageFrame>
  )
}
