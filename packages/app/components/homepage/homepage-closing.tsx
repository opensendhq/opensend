import { HomepageGithubButton } from '@/components/homepage/homepage-github-button'
import { HomepageHeading } from '@/components/homepage/homepage-heading'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HOMEPAGE_INSET_CLASS, HOMEPAGE_SIGN_IN_PATH } from '@/constants/homepage'
import { HomepageInvertedContext } from '@/lib/homepage-inverted-context'
import { ArrowRight } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { PixelField } from '@repo/ui/components/pixel-field'
import { Reveal } from '@repo/ui/components/reveal'
import { ToneBand } from '@repo/ui/components/tone-band'
import { PIXEL_PATTERNS, PIXEL_STRIP_CELL } from '@repo/ui/constants/pixel'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function HomepageClosing() {
  return (
    <HomepageSection tone={FEATURE_TONES.BLUE}>
      <ToneBand>
        <HomepageInvertedContext value>
          <div className="relative isolate overflow-hidden">
            <div aria-hidden className="text-tone absolute inset-0 -z-10 max-md:opacity-45">
              <PixelField pattern={PIXEL_PATTERNS.HERO} cell={PIXEL_STRIP_CELL} alive />
            </div>
            <div
              className={cn(
                HOMEPAGE_INSET_CLASS,
                'flex flex-wrap items-end justify-between gap-8 py-16 lg:py-24',
              )}
            >
              <HomepageHeading
                lead={m['homepage.closing.lead']()}
                rest={m['homepage.closing.rest']()}
                className="max-w-[36rem]"
              />
              <Reveal delay={0.12} className="flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link to={HOMEPAGE_SIGN_IN_PATH} className="group no-underline">
                    {m['homepage.nav.getStarted']()}
                    <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
                  </Link>
                </Button>
                <HomepageGithubButton size="lg" variant="outline" className="text-foreground" />
              </Reveal>
            </div>
          </div>
        </HomepageInvertedContext>
      </ToneBand>
    </HomepageSection>
  )
}
