import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SiteLinkCells } from '@/components/site/site-link-cells'
import { SitePage } from '@/components/site/site-page'
import { SiteStepCells } from '@/components/site/site-step-cells'
import { SITE_TOOL_PROMISES } from '@/constants/site-tools'
import { siteToolCells } from '@/lib/site-tools'
import { ShieldCheck, Wrench } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteTools() {
  return (
    <SitePage tone={FEATURE_TONES.NEUTRAL} related={false}>
      <SiteHero
        lead={m['site.tools.hub.lead']()}
        rest={m['site.tools.hub.rest']()}
        tag={{ icon: Wrench, label: m['site.tools.hub.title']() }}
      />
      <SiteLinkCells heading={m['site.tools.hub.list']()} cells={siteToolCells()} />
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ShieldCheck}
          label={m['site.tools.hub.rulesLabel']()}
          lead={m['site.tools.hub.rulesLead']()}
          rest={m['site.tools.hub.rulesRest']()}
        />
        <SiteStepCells steps={SITE_TOOL_PROMISES} />
      </HomepageSection>
    </SitePage>
  )
}
