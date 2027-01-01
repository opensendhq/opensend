import { HomepagePriceBar } from '@/components/homepage/homepage-price-bar'
import { SesCostCalculatorLines } from '@/components/site/tools/ses-cost-calculator-lines'
import { SesCostCalculatorSum } from '@/components/site/tools/ses-cost-calculator-sum'
import { SiteToolFindings } from '@/components/site/site-tool-findings'
import { AMAZON_SES_PRICING_URL, SENDING_PRICES_READ_ON } from '@/constants/sending-prices'
import {
  SES_COST_HEADLINE_CLASS,
  SES_COST_TOTAL_CLASS,
  SES_WAY_FACES,
} from '@/constants/site-tool-ses-cost-calculator'
import { dashboardLongDay } from '@/lib/dashboard-format'
import { homepagePriceShare } from '@/lib/homepage-price'
import { sendingPrice } from '@/lib/sending-prices'
import { sesCents, sesPerThousand, sesYear } from '@/lib/ses-cost'
import { sesAmount, sesNotes, sesVerdict, sesWayName } from '@/lib/ses-cost-text'
import type { SesCostCalculatorPartProps } from '@/types/interfaces/site-tool-ses-cost-calculator'
import { Calculator } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { MoreLink } from '@repo/ui/components/more-link'
import { SegmentedTabs } from '@repo/ui/components/segmented-tabs'
import { SEGMENTED_TABS_SIZES } from '@repo/ui/constants/ui'

export function SesCostCalculatorBill({ tool }: SesCostCalculatorPartProps) {
  const bill = tool.bills.find((entry) => entry.way === tool.shown)
  const least = tool.bills.find((entry) => entry.way === tool.cheapest)

  if (!tool.usage || !bill || !least) {
    return (
      <EmptySlot
        icon={Calculator}
        title={m['site.tools.sesCostCalculator.emptyTitle']()}
        description={m['site.tools.sesCostCalculator.emptyLine']()}
      />
    )
  }

  const most = Math.max(...tool.bills.map((entry) => sesCents(entry.total)))
  const each = sesPerThousand(bill.total, tool.usage.sent)

  return (
    <div className="grid grid-cols-1 gap-6">
      <div aria-live="polite" className={SES_COST_HEADLINE_CLASS}>
        <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span className={SES_COST_TOTAL_CLASS}>
            <AnimatedNumber value={sesAmount(bill.total)} spoken />
          </span>
          <span className="text-muted-foreground text-sm">
            {m['site.tools.sesCostCalculator.month']()}
          </span>
        </p>
        <p className="text-muted-foreground text-sm leading-5">{sesVerdict(bill, least)}</p>
      </div>
      <dl className="grid gap-3 text-[13.5px] leading-5 tabular-nums">
        {tool.bills.map((entry) => (
          <HomepagePriceBar
            key={entry.way}
            ours={entry.way === bill.way}
            name={sesWayName(entry.way)}
            amount={sesAmount(entry.total)}
            share={homepagePriceShare(sesCents(entry.total), most)}
          />
        ))}
      </dl>
      <SegmentedTabs
        size={SEGMENTED_TABS_SIZES.PANEL}
        aria-label={m['site.tools.sesCostCalculator.waysLabel']()}
        items={SES_WAY_FACES.map(({ way, icon, label }) => ({ value: way, label: label(), icon }))}
        value={bill.way}
        onValueChange={tool.setWay}
      />
      <SesCostCalculatorLines bill={bill} usage={tool.usage} />
      <dl className="grid gap-2.5 text-sm leading-5">
        <SesCostCalculatorSum
          label={m['site.tools.sesCostCalculator.total']()}
          value={sesAmount(bill.total)}
        />
        <SesCostCalculatorSum
          label={m['site.tools.sesCostCalculator.perThousand']()}
          value={each === null ? m['site.tools.sesCostCalculator.noSent']() : sendingPrice(each)}
        />
        <SesCostCalculatorSum
          label={m['site.tools.sesCostCalculator.year']()}
          value={sesAmount(sesYear(bill.total))}
        />
      </dl>
      <SiteToolFindings items={sesNotes(bill, least, tool.usage)} />
      <p className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] leading-5">
        {m['site.tools.sesCostCalculator.readOn']({
          date: dashboardLongDay(SENDING_PRICES_READ_ON),
        })}
        <MoreLink to={AMAZON_SES_PRICING_URL} external>
          {m['site.tools.sesCostCalculator.source']()}
        </MoreLink>
      </p>
    </div>
  )
}
