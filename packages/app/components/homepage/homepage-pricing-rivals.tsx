import {
  homepageCompareDate,
  homepageRivalHead,
  homepageRivalLines,
  homepageRivalRows,
} from '@/lib/homepage-compare'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HomepageHeading } from '@/components/homepage/homepage-heading'
import { HOMEPAGE_COMPARE_OURS_ID } from '@/constants/homepage-compare'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { HOMEPAGE_SENDER_BRANDS } from '@/constants/homepage-brands'
import { ProductMark } from '@repo/ui/components/product-mark'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'

export function HomepagePricingRivals() {
  const lines = homepageRivalLines()
  const sources = lines.flatMap((line) => [
    ...(line.source ? [{ id: line.id, href: line.source, label: line.name }] : []),
    ...(line.listsSource
      ? [
          {
            id: `${line.id}-lists`,
            href: line.listsSource,
            label: m['homepage.pricing.rivalsListsSource']({ rival: line.name }),
          },
        ]
      : []),
  ])

  return (
    <HomepageSection className="bg-border grid gap-px">
      <div className={cn(HOMEPAGE_INSET_CLASS, 'bg-background py-14 lg:py-20')}>
        <HomepageHeading
          lead={m['homepage.pricing.rivalsLead']()}
          rest={m['homepage.pricing.rivalsRest']({ date: homepageCompareDate() })}
        />
      </div>
      <div className="text-muted-foreground">
        <ResponsiveTable
          flush
          stacked={false}
          label={m['homepage.pricing.rivalsLabel']()}
          head={homepageRivalHead()}
          rows={homepageRivalRows(lines)}
          cell={(value, column, row) => {
            const line = lines[row]
            const ours = line?.id === HOMEPAGE_COMPARE_OURS_ID
            if (column !== 0 || !line) {
              return ours ? <span className="text-foreground font-medium">{value}</span> : value
            }
            return (
              <span className="text-foreground flex min-w-0 items-center gap-2 font-medium">
                {ours ? <ProductMark className="h-4 max-[389px]:hidden" /> : null}
                {line.mark ? (
                  <LanguageMark
                    language={line.mark}
                    brands={HOMEPAGE_SENDER_BRANDS}
                    className="size-4 max-[389px]:hidden"
                  />
                ) : null}
                {!ours && !line.mark ? (
                  <span aria-hidden className="size-4 shrink-0 max-[389px]:hidden" />
                ) : null}
                <span className="truncate">{value}</span>
              </span>
            )
          }}
        />
      </div>
      <div
        className={cn(
          HOMEPAGE_INSET_CLASS,
          'bg-background text-muted-foreground flex flex-wrap items-baseline gap-x-4 gap-y-1 py-6 text-[13px] leading-5',
        )}
      >
        <span>{m['homepage.pricing.rivalsSources']()}</span>
        {sources.map((link) => (
          <a
            key={link.id}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-hover underline underline-offset-2"
          >
            {link.label}
          </a>
        ))}
      </div>
    </HomepageSection>
  )
}
