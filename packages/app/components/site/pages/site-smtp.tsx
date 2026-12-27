import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SiteSamples } from '@/components/site/site-samples'
import { docsPagePath } from '@/constants/docs-nav'
import { SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import {
  SITE_SMTP_API_PATH,
  SITE_SMTP_QUESTIONS,
  SITE_SMTP_SETUP_PATH,
  SITE_SMTP_WAYS,
} from '@/constants/site-smtp'
import { DOCS_SAMPLE_EMAILS_SEND } from '@/constants/docs-samples/emails.generated'
import { PaperPlaneTilt } from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteSmtp() {
  return (
    <SitePage tone={FEATURE_TONES.BLUE}>
      <SiteHero
        lead={m['site.smtp.heroLead']()}
        rest={m['site.smtp.heroRest']({ product: PRODUCT_NAME })}
        docs={docsPagePath('sending')}
        ownServer
      />
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={PaperPlaneTilt}
          label={m['site.smtp.todayLabel']()}
          lead={m['site.smtp.todayLead']()}
          rest={m['site.smtp.todayRest']()}
        >
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
            <MoreLink to={SITE_SMTP_API_PATH}>{m['site.smtp.linkApi']()}</MoreLink>
            <MoreLink to={docsPagePath('sending')}>{m['site.smtp.linkDocs']()}</MoreLink>
            <MoreLink to={SITE_SMTP_SETUP_PATH}>{m['site.smtp.linkSetup']()}</MoreLink>
          </div>
        </SiteIntro>
        <div className={SITE_STEPS_REVERSED_CLASS}>
          <SiteFigure
            lead={m['site.smtp.todayFigureLead']()}
            rest={m['site.smtp.todayFigureRest']()}
          >
            <SiteSamples sample={DOCS_SAMPLE_EMAILS_SEND} />
          </SiteFigure>
          <HomepageFactList facts={SITE_SMTP_WAYS} />
        </div>
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.smtp.questionsLead']()}
        rest={m['site.smtp.questionsRest']()}
        items={SITE_SMTP_QUESTIONS()}
      />
    </SitePage>
  )
}
