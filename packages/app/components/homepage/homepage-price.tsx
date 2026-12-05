import { HomepageIntro } from '@/components/homepage/homepage-intro'
import { HomepagePriceBar } from '@/components/homepage/homepage-price-bar'
import { HomepageSection } from '@/components/homepage/homepage-section'
import {
  HOMEPAGE_INSET_CLASS,
  HOMEPAGE_SECTION_IDS,
  HOMEPAGE_SECTION_MARKS,
} from '@/constants/homepage'
import {
  HOMEPAGE_COMPARE_MAILGUN,
  HOMEPAGE_COMPARE_RESEND,
  HOMEPAGE_COMPARE_RIVALS,
} from '@/constants/homepage-compare'
import { homepageCompareDate } from '@/lib/homepage-compare'
import {
  homepagePriceAmount,
  homepagePriceBest,
  homepagePriceMost,
  homepagePriceRows,
  homepagePriceShare,
  homepagePriceVerdict,
} from '@/lib/homepage-price'
import { homepageCount, homepageMoney } from '@/lib/homepage-pricing'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { EASED_UNDERLINE_CLASS } from '@repo/ui/constants/ui'
import { cn } from '@repo/ui/lib/utils'

export function HomepagePrice() {
  const mark = HOMEPAGE_SECTION_MARKS[HOMEPAGE_SECTION_IDS.PRICING]
  const rows = homepagePriceRows()
  const rival = HOMEPAGE_COMPARE_RESEND.name

  return (
    <HomepageSection
      id={HOMEPAGE_SECTION_IDS.PRICING}
      tone={mark.tone}
      className="bg-border grid gap-px"
    >
      <HomepageIntro
        section={HOMEPAGE_SECTION_IDS.PRICING}
        lead={m['homepage.price.lead']({ percent: homepagePriceBest(rows), rival })}
        rest={m['homepage.price.rest']({ rival })}
        className="bg-background"
      >
        <MoreLink to={APP_PATHS.PRICING} className="mt-7">
          {m['homepage.price.plans']()}
        </MoreLink>
      </HomepageIntro>
      <ul className="bg-border grid gap-px lg:grid-cols-3">
        {rows.map((row) => {
          const most = homepagePriceMost(row)

          return (
            <li
              key={row.id}
              className="bg-background flex flex-col px-6 py-9 sm:px-10 lg:py-11 lg:first:pl-16 lg:last:pr-16"
            >
              <p className={cn(STRIP_LABEL_CLASS, 'text-muted-foreground')}>{row.plan}</p>
              <p className="text-foreground mt-4 text-[1.75rem] font-medium leading-9 tracking-[-0.03em] tabular-nums">
                {homepagePriceVerdict(row)}
              </p>
              <p className="text-muted-foreground mt-2 text-[15px] leading-6">
                {m['homepage.price.basis']({
                  count: homepageCount(row.emails),
                  contacts: homepageCount(row.contacts),
                })}
              </p>
              <dl className="mt-auto grid gap-3 pt-7 text-[13.5px] leading-5 tabular-nums">
                <HomepagePriceBar
                  ours
                  name={m['homepage.price.here']()}
                  amount={homepageMoney(row.oursCents)}
                  share={homepagePriceShare(row.oursCents, most)}
                />
                {row.rivals.map((entry) => (
                  <HomepagePriceBar
                    key={entry.id}
                    name={entry.name}
                    amount={homepagePriceAmount(entry)}
                    share={homepagePriceShare(entry.cents, most)}
                  />
                ))}
              </dl>
            </li>
          )
        })}
      </ul>
      <div
        className={cn(
          HOMEPAGE_INSET_CLASS,
          'bg-background text-muted-foreground py-5 text-[13px] leading-5',
        )}
      >
        <p className="max-w-[60rem]">
          {m['homepage.price.note']({
            rival,
            other: HOMEPAGE_COMPARE_MAILGUN.name,
            date: homepageCompareDate(),
          })}
        </p>
        <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
          {HOMEPAGE_COMPARE_RIVALS.map((entry) => (
            <a
              key={entry.id}
              href={entry.source}
              target="_blank"
              rel="noopener noreferrer"
              className={cn('text-foreground', EASED_UNDERLINE_CLASS)}
            >
              {m['homepage.price.source']({ rival: entry.name })}
            </a>
          ))}
        </p>
      </div>
    </HomepageSection>
  )
}
