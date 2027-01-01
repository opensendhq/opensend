import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteIntro } from '@/components/site/site-intro'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { AMAZON_SES_PRICING_URL } from '@/constants/sending-prices'
import {
  SES_COST_LEFT_OUT,
  sesItemsHead,
  sesItemsRows,
  sesPlansHead,
  sesPlansRows,
  sesPricesNote,
  sesPricesRest,
} from '@/constants/site-tool-ses-cost-calculator'
import { ListMagnifyingGlass, Receipt } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'
import { cn } from '@repo/ui/lib/utils'

export function SesCostCalculatorReference() {
  return (
    <>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Receipt}
          label={m['site.tools.sesCostCalculator.pricesLabel']()}
          lead={m['site.tools.sesCostCalculator.pricesLead']()}
          rest={sesPricesRest()}
        >
          <MoreLink to={AMAZON_SES_PRICING_URL} external className="mt-8">
            {m['site.tools.sesCostCalculator.source']()}
          </MoreLink>
        </SiteIntro>
        <div className="text-muted-foreground grid gap-px">
          <ResponsiveTable
            flush
            stacked={false}
            label={m['site.tools.sesCostCalculator.plansTable']()}
            head={sesPlansHead()}
            rows={sesPlansRows()}
          />
          <ResponsiveTable
            flush
            label={m['site.tools.sesCostCalculator.itemsTable']()}
            head={sesItemsHead()}
            rows={sesItemsRows()}
          />
        </div>
        <p
          className={cn(
            HOMEPAGE_INSET_CLASS,
            'bg-background text-muted-foreground py-5 text-[13px] leading-5',
          )}
        >
          {sesPricesNote()}
        </p>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ListMagnifyingGlass}
          label={m['site.tools.sesCostCalculator.leftOutLabel']()}
          lead={m['site.tools.sesCostCalculator.leftOutLead']()}
          rest={m['site.tools.sesCostCalculator.leftOutRest']()}
        />
        <HomepageFactCards facts={SES_COST_LEFT_OUT} />
      </HomepageSection>
    </>
  )
}
