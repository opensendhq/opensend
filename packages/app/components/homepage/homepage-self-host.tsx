import { HomepageHeading } from '@/components/homepage/homepage-heading'
import { HomepageHostingCard } from '@/components/homepage/homepage-hosting-card'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HomepageStackMark } from '@/components/homepage/homepage-stack-mark'
import {
  HOMEPAGE_BAND_TAG_CLASS,
  HOMEPAGE_INSET_CLASS,
  HOMEPAGE_SECTION_IDS,
  HOMEPAGE_SECTION_MARKS,
  HOMEPAGE_SIGN_IN_PATH,
} from '@/constants/homepage'
import {
  HOMEPAGE_HOSTING_PART_CLASS,
  HOMEPAGE_HOSTING_ROW_CLASS,
  HOMEPAGE_HOSTING_TILE_CLASS,
  HOMEPAGE_HOSTING_WAYS,
  HOMEPAGE_OWNED_PARTS,
  HOMEPAGE_START_STEPS,
} from '@/constants/homepage-hosting'
import { HomepageInvertedContext } from '@/lib/homepage-inverted-context'
import { ArrowRight } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { MoreLink } from '@repo/ui/components/more-link'
import { ToneBand } from '@repo/ui/components/tone-band'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function HomepageSelfHost() {
  const mark = HOMEPAGE_SECTION_MARKS[HOMEPAGE_SECTION_IDS.SELF_HOST]

  return (
    <HomepageSection id={HOMEPAGE_SECTION_IDS.SELF_HOST} tone={mark.tone}>
      <ToneBand>
        <HomepageInvertedContext value>
          <div className={HOMEPAGE_BAND_TAG_CLASS}>
            <ToneTag icon={mark.icon} tilted>
              {mark.name()}
            </ToneTag>
          </div>
          <div className={cn(HOMEPAGE_INSET_CLASS, 'grid gap-12 py-16 lg:gap-16 lg:py-24')}>
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
              <div className="min-w-0">
                <HomepageHeading
                  lead={m['homepage.selfHost.lead']()}
                  rest={m['homepage.selfHost.rest']()}
                />
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button asChild size="lg" variant="outline" className="text-foreground">
                    <Link to={HOMEPAGE_SIGN_IN_PATH} className="group no-underline">
                      {m['homepage.selfHost.cloudButton']()}
                      <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="text-foreground">
                    <Link to={APP_PATHS.SELF_HOST} className="group no-underline">
                      {m['homepage.selfHost.selfButton']()}
                      <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
                    </Link>
                  </Button>
                </div>
              </div>
              <HomepageHostingCard
                label={m['homepage.selfHost.waysLabel']()}
                footer={
                  <MoreLink to={APP_PATHS.PRICING}>{m['homepage.selfHost.cloudLink']()}</MoreLink>
                }
              >
                <ol className="divide-y">
                  {HOMEPAGE_HOSTING_WAYS.map((way, index) => {
                    const Mark = way.icon

                    return (
                      <li key={way.id}>
                        <Link to={way.to} className={HOMEPAGE_HOSTING_ROW_CLASS}>
                          <span className={HOMEPAGE_HOSTING_TILE_CLASS}>
                            <Mark aria-hidden className="size-[18px]" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="text-foreground flex flex-wrap items-center gap-2 text-sm font-medium">
                              {way.title()}
                              {way.soon ? (
                                <Badge variant={TIMELINE_TONES.NEUTRAL}>
                                  {m['homepage.menu.soon']()}
                                </Badge>
                              ) : null}
                            </span>
                            <span className="text-muted-foreground mt-0.5 block text-[13px] leading-5">
                              {way.line()}
                            </span>
                          </span>
                          <span
                            aria-hidden
                            className="text-muted-foreground font-mono text-xs tabular-nums"
                          >
                            {index + 1}
                          </span>
                        </Link>
                      </li>
                    )
                  })}
                </ol>
              </HomepageHostingCard>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <HomepageHostingCard label={m['homepage.selfHost.ownLabel']()}>
                <ul className="divide-y">
                  {HOMEPAGE_OWNED_PARTS.map((part) => (
                    <li key={part.id} className={HOMEPAGE_HOSTING_PART_CLASS}>
                      <span className={HOMEPAGE_HOSTING_TILE_CLASS}>
                        <HomepageStackMark part={part} className="size-[18px]" />
                      </span>
                      <span className="text-foreground min-w-0 flex-1 text-sm font-medium">
                        {part.name()}
                      </span>
                      <span className="text-muted-foreground max-w-[60%] text-right text-[13px] leading-5">
                        {part.note()}
                      </span>
                    </li>
                  ))}
                </ul>
              </HomepageHostingCard>
              <HomepageHostingCard
                label={m['homepage.selfHost.startLabel']()}
                footer={<MoreLink to={APP_PATHS.SELF_HOST}>{m['homepage.selfHost.guide']()}</MoreLink>}
              >
                <ol className="divide-y">
                  {HOMEPAGE_START_STEPS.map((step, index) => {
                    const Icon = step.icon

                    return (
                      <li key={step.id} className={HOMEPAGE_HOSTING_PART_CLASS}>
                        <span className={HOMEPAGE_HOSTING_TILE_CLASS}>
                          <Icon aria-hidden className="size-[18px]" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="text-foreground flex items-baseline gap-2 text-sm font-medium">
                            <span
                              aria-hidden
                              className="text-muted-foreground font-mono text-xs tabular-nums"
                            >
                              {index + 1}
                            </span>
                            {step.title()}
                          </span>
                          <span className="text-muted-foreground mt-0.5 block text-[13px] leading-5">
                            {step.line()}
                          </span>
                        </span>
                      </li>
                    )
                  })}
                </ol>
              </HomepageHostingCard>
            </div>
          </div>
        </HomepageInvertedContext>
      </ToneBand>
    </HomepageSection>
  )
}
