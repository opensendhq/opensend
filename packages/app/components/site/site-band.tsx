import { HomepageBandFacts } from '@/components/homepage/homepage-band-facts'
import { HomepageHeading } from '@/components/homepage/homepage-heading'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HOMEPAGE_BAND_TAG_CLASS, HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { HomepageInvertedContext } from '@/lib/homepage-inverted-context'
import type { SiteBandProps } from '@/types/interfaces/site'
import { Reveal } from '@repo/ui/components/reveal'
import { ToneBand } from '@repo/ui/components/tone-band'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { cn } from '@repo/ui/lib/utils'

export function SiteBand({ icon, label, lead, rest, tone, facts, children }: SiteBandProps) {
  return (
    <HomepageSection tone={tone}>
      <ToneBand>
        <HomepageInvertedContext value>
          <div className={HOMEPAGE_BAND_TAG_CLASS}>
            <ToneTag icon={icon} tilted>
              {label}
            </ToneTag>
          </div>
          <div
            className={cn(
              HOMEPAGE_INSET_CLASS,
              'grid items-center gap-12 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24',
            )}
          >
            <div className="min-w-0">
              <HomepageHeading lead={lead} rest={rest} />
              {facts ? <HomepageBandFacts facts={facts} className="mt-10" /> : null}
            </div>
            {children ? (
              <Reveal delay={0.1} className="grid min-w-0 content-start gap-4">
                {children}
              </Reveal>
            ) : null}
          </div>
        </HomepageInvertedContext>
      </ToneBand>
    </HomepageSection>
  )
}
