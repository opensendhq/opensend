import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteGate } from '@/components/site/site-gate'
import { SiteIntro } from '@/components/site/site-intro'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { SITE_METHODS_SLOT_CLASS } from '@/constants/site'
import { SITE_METHODS_VIEW } from '@/constants/site-pages'
import type { SiteMethodsProps } from '@/types/interfaces/site'
import { BracketsCurly } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function SiteMethods({ resources, className }: SiteMethodsProps) {
  return (
    <HomepageSection tone={FEATURE_TONES.NEUTRAL} className={cn('bg-border grid gap-px', className)}>
      <SiteIntro
        icon={BracketsCurly}
        label={m['site.kit.methodsLabel']()}
        lead={m['site.kit.methodsLead']()}
        rest={m['site.kit.methodsRest']()}
      />
      <div className={cn(HOMEPAGE_INSET_CLASS, 'bg-background py-10 lg:py-12')}>
        <SiteGate prerendered className={SITE_METHODS_SLOT_CLASS}>
          <SITE_METHODS_VIEW resources={resources} />
        </SiteGate>
      </div>
    </HomepageSection>
  )
}
