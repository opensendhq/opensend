import { HomepageHeading } from '@/components/homepage/homepage-heading'
import { HomepageHostChips } from '@/components/homepage/homepage-host-chips'
import { HomepageSection } from '@/components/homepage/homepage-section'
import {
  HOMEPAGE_BAND_TAG_CLASS,
  HOMEPAGE_CLONE_SAMPLE,
  HOMEPAGE_INSET_CLASS,
  HOMEPAGE_SECTION_IDS,
  HOMEPAGE_SECTION_MARKS,
  HOMEPAGE_SIGN_IN_PATH,
  HOMEPAGE_TERMINAL_CARET,
  HOMEPAGE_TERMINAL_CHARS_PER_SECOND,
} from '@/constants/homepage'
import {
  HOMEPAGE_BAND_BADGE_CLASS,
  HOMEPAGE_HOSTING_ROW_CLASS,
  HOMEPAGE_HOSTING_WAYS,
} from '@/constants/homepage-hosting'
import { HomepageInvertedContext } from '@/lib/homepage-inverted-context'
import { homepageTyped } from '@/lib/homepage-typed'
import { ArrowRight } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CopyButton } from '@repo/ui/components/copy-button'
import { MoreLink } from '@repo/ui/components/more-link'
import { ToneBand } from '@repo/ui/components/tone-band'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { useTypedCount } from '@repo/ui/hooks/use-typed-count'
import { cn } from '@repo/ui/lib/utils'
import { useInView } from 'motion/react'
import { useRef } from 'react'
import { Link } from 'react-router'

export function HomepageSelfHost() {
  const terminal = useRef<HTMLDivElement>(null)
  const seen = useInView(terminal, { once: true, amount: 0.5 })
  const typed = useTypedCount(
    HOMEPAGE_CLONE_SAMPLE.length,
    seen,
    HOMEPAGE_TERMINAL_CHARS_PER_SECOND,
  )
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
          <div
            className={cn(
              HOMEPAGE_INSET_CLASS,
              'grid gap-12 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24',
            )}
          >
            <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-12">
              <div className="order-1 min-w-0">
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
              <div className="order-3 grid min-w-0 gap-4">
                <p className="text-[15px] font-medium leading-6 tracking-[-0.01em]">
                  {m['homepage.selfHost.runLead']()}{' '}
                  <span className="opacity-75">{m['homepage.selfHost.runRest']()}</span>
                </p>
                <div ref={terminal} className="min-w-0">
                  <CodeFigure
                    code={homepageTyped(HOMEPAGE_CLONE_SAMPLE, typed, HOMEPAGE_TERMINAL_CARET)}
                    language={CODE_LANGUAGES.BASH}
                    caption={m['homepage.selfHost.terminal']()}
                    className="text-foreground shadow-overlay"
                    actions={
                      <CopyButton
                        value={HOMEPAGE_CLONE_SAMPLE}
                        label={m['homepage.selfHost.copy']()}
                        reveal={false}
                      />
                    }
                  />
                </div>
              </div>
            </div>
            <div className="order-2 grid min-w-0 content-start gap-6">
              <div className="bg-card text-foreground rounded-surface shadow-overlay overflow-hidden border">
                <p className={cn(STRIP_LABEL_CLASS, 'text-muted-foreground border-b px-4 py-3')}>
                  {m['homepage.selfHost.waysLabel']()}
                </p>
                <ol className="divide-y">
                  {HOMEPAGE_HOSTING_WAYS.map((way, index) => {
                    const Mark = way.icon

                    return (
                      <li key={way.id}>
                        <Link to={way.to} className={HOMEPAGE_HOSTING_ROW_CLASS}>
                          <span className="bg-background flex size-9 shrink-0 items-center justify-center rounded-lg border">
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
                <p className="border-t px-4 py-3">
                  <MoreLink to={APP_PATHS.PRICING}>{m['homepage.selfHost.cloudLink']()}</MoreLink>
                </p>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <p className="text-[15px] font-medium leading-6 tracking-[-0.01em]">
                    {m['homepage.selfHost.bootLead']()}{' '}
                    <span className="opacity-75">{m['homepage.selfHost.bootRest']()}</span>
                  </p>
                  <Badge variant={TIMELINE_TONES.NEUTRAL} className={HOMEPAGE_BAND_BADGE_CLASS}>
                    {m['homepage.menu.soon']()}
                  </Badge>
                </div>
                <HomepageHostChips className="mt-3.5" />
              </div>
            </div>
          </div>
        </HomepageInvertedContext>
      </ToneBand>
    </HomepageSection>
  )
}
