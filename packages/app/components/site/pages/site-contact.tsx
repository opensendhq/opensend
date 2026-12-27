import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteSignposts } from '@/components/site/pages/site-signposts'
import { SiteContactForm } from '@/components/site/site-contact-form'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SITE_CONTACT_ROUTES, siteContactQuestions } from '@/constants/site-contact'
import { Signpost } from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { Toaster } from '@repo/ui/components/toaster'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteContact() {
  return (
    <SitePage tone={FEATURE_TONES.NEUTRAL}>
      <Toaster />
      <SiteHero
        lead={m['site.contact.heroLead']()}
        rest={m['site.contact.heroRest']({ product: PRODUCT_NAME })}
        aside={<SiteContactForm />}
      />
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Signpost}
          label={m['site.contact.routesLabel']()}
          lead={m['site.contact.routesLead']()}
          rest={m['site.contact.routesRest']()}
        />
        <SiteSignposts posts={SITE_CONTACT_ROUTES} />
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.contact.questionsLead']()}
        rest={m['site.contact.questionsRest']()}
        items={siteContactQuestions()}
      />
    </SitePage>
  )
}
