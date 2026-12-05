import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageIntro } from '@/components/homepage/homepage-intro'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HOMEPAGE_SECTION_IDS, HOMEPAGE_SECTION_MARKS } from '@/constants/homepage'
import {
  HOMEPAGE_SHAPE_NUMBER_PAD,
  HOMEPAGE_SHAPE_NUMBER_WIDTH,
  HOMEPAGE_SHAPE_STEPS,
  HOMEPAGE_TRUST_FACTS,
} from '@/constants/homepage-open-source'
import { ArrowUpRight } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_REPOSITORY_URL } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { MoreLink } from '@repo/ui/components/more-link'
import { ToneTile } from '@repo/ui/components/tone-tile'
import { TONE_TILE_GROUP_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function HomepageOpenSource() {
  const mark = HOMEPAGE_SECTION_MARKS[HOMEPAGE_SECTION_IDS.OPEN_SOURCE]

  return (
    <HomepageSection
      id={HOMEPAGE_SECTION_IDS.OPEN_SOURCE}
      tone={mark.tone}
      className="bg-border grid gap-px"
    >
      <HomepageIntro
        section={HOMEPAGE_SECTION_IDS.OPEN_SOURCE}
        lead={m['homepage.openSource.lead']()}
        rest={m['homepage.openSource.rest']()}
        className="bg-background"
      >
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button asChild variant="outline">
            <a
              href={PRODUCT_REPOSITORY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="no-underline"
            >
              {m['homepage.openSource.repository']()}
              <ArrowUpRight />
            </a>
          </Button>
          <MoreLink to={APP_PATHS.ABOUT}>{m['homepage.openSource.about']()}</MoreLink>
        </div>
      </HomepageIntro>
      <ol className="bg-border grid gap-px lg:grid-cols-3">
        {HOMEPAGE_SHAPE_STEPS.map((step, index) => (
          <li
            key={step.id}
            className={cn(
              TONE_TILE_GROUP_CLASS,
              'bg-background px-6 py-9 sm:px-10 lg:py-11 lg:first:pl-16 lg:last:pr-16',
            )}
          >
            <div className="flex items-center justify-between gap-3">
              <ToneTile icon={step.icon} lively className="size-8" />
              <span aria-hidden className="text-muted-foreground font-mono text-xs tabular-nums">
                {String(index + 1).padStart(HOMEPAGE_SHAPE_NUMBER_WIDTH, HOMEPAGE_SHAPE_NUMBER_PAD)}
              </span>
            </div>
            <p className="text-foreground mt-6 text-[19px] font-medium leading-6 tracking-[-0.02em]">
              {step.title()}
            </p>
            <p className="text-muted-foreground mt-2 text-[15px] leading-6">{step.line()}</p>
          </li>
        ))}
      </ol>
      <HomepageFacts facts={HOMEPAGE_TRUST_FACTS} />
    </HomepageSection>
  )
}
