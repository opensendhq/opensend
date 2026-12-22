import { HomepageHeading } from '@/components/homepage/homepage-heading'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { homepagePricingHead, homepagePricingRows } from '@/lib/homepage-pricing'
import { m } from '@repo/messages/paraglide/messages'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'
import { cn } from '@repo/ui/lib/utils'

export function HomepagePricingTable() {
  return (
    <HomepageSection className="bg-border grid gap-px">
      <div className={cn(HOMEPAGE_INSET_CLASS, 'bg-background py-14 lg:py-20')}>
        <HomepageHeading
          lead={m['homepage.pricing.tableLead']()}
          rest={m['homepage.pricing.tableRest']()}
        />
      </div>
      <div className="text-muted-foreground min-w-0">
        <ResponsiveTable
          flush
          label={m['homepage.pricing.tableLabel']()}
          head={homepagePricingHead()}
          rows={homepagePricingRows()}
          stacked={false}
        />
      </div>
    </HomepageSection>
  )
}
