import { CalendarBlank, CalendarDots } from '@phosphor-icons/react'
import { HomepageHeading } from '@/components/homepage/homepage-heading'
import {
  HOMEPAGE_INSET_CLASS,
  HOMEPAGE_PAGE_HEADING_TAG,
  HOMEPAGE_SECTION_IDS,
  HOMEPAGE_SECTION_MARKS,
} from '@/constants/homepage'
import { homepageYearlyLabel } from '@/lib/homepage-pricing'
import type { HomepagePricingHeadProps } from '@/types/interfaces/homepage-pricing'
import { DASHBOARD_BILLING_INTERVALS } from '@repo/api/constants/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import { SegmentedToggle } from '@repo/ui/components/segmented-toggle'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { cn } from '@repo/ui/lib/utils'

export function HomepagePricingHead({ interval, onIntervalChange }: HomepagePricingHeadProps) {
  const mark = HOMEPAGE_SECTION_MARKS[HOMEPAGE_SECTION_IDS.PRICING]

  return (
    <div
      className={cn(
        HOMEPAGE_INSET_CLASS,
        'bg-background flex flex-wrap items-end justify-between gap-8 py-14 lg:py-20',
      )}
    >
      <div className="min-w-0">
        <ToneTag icon={mark.icon}>{mark.name()}</ToneTag>
        <HomepageHeading
          as={HOMEPAGE_PAGE_HEADING_TAG}
          lead={m['homepage.pricing.pageLead']()}
          rest={m['homepage.pricing.pageRest']()}
          className="mt-6"
        />
      </div>
      <SegmentedToggle
        aria-label={m['homepage.pricing.period']()}
        value={interval}
        onValueChange={onIntervalChange}
        items={[
          {
            value: DASHBOARD_BILLING_INTERVALS.MONTH,
            label: m['homepage.pricing.monthly'](),
            icon: CalendarBlank,
          },
          {
            value: DASHBOARD_BILLING_INTERVALS.YEAR,
            label: homepageYearlyLabel(),
            icon: CalendarDots,
          },
        ]}
      />
    </div>
  )
}
