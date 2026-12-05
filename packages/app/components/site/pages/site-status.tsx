import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteStatusLive } from '@/components/site/pages/site-status-live'
import { SiteStatusParts } from '@/components/site/pages/site-status-parts'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { SITE_STATUS_INTERVAL_SECONDS, SITE_STATUS_QUESTIONS } from '@/constants/site-status'
import { ClockCounterClockwise, Stack } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function SiteStatus() {
  return (
    <SitePage tone={FEATURE_TONES.NEUTRAL}>
      <SiteHero
        lead={m['site.status.heroLead']()}
        rest={m['site.status.heroRest']({ count: SITE_STATUS_INTERVAL_SECONDS })}
        aside={<SiteStatusLive />}
      />
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Stack}
          label={m['site.status.partsLabel']()}
          lead={m['site.status.partsLead']()}
          rest={m['site.status.partsRest']()}
        />
        <SiteStatusParts />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px lg:grid-cols-2">
        <SiteIntro
          icon={ClockCounterClockwise}
          label={m['site.status.historyLabel']()}
          lead={m['site.status.historyLead']()}
          rest={m['site.status.historyRest']()}
        />
        <div className={cn(HOMEPAGE_INSET_CLASS, 'bg-background grid py-10 lg:py-12')}>
          <EmptySlot
            framed
            icon={ClockCounterClockwise}
            title={m['site.status.historyEmptyTitle']()}
            description={m['site.status.historyEmptyLine']()}
          />
        </div>
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.status.questionsLead']()}
        rest={m['site.status.questionsRest']()}
        items={SITE_STATUS_QUESTIONS()}
      />
    </SitePage>
  )
}
