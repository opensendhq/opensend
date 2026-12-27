import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteSecurityClose } from '@/components/site/pages/site-security-close'
import { SiteSecurityRules } from '@/components/site/pages/site-security-rules'
import { SiteSecurityScopes } from '@/components/site/pages/site-security-scopes'
import { SiteSecuritySignIn } from '@/components/site/pages/site-security-sign-in'
import { SiteBand } from '@/components/site/site-band'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SiteSamples } from '@/components/site/site-samples'
import { SiteSnippet } from '@/components/site/site-snippet'
import { DOCS_TS } from '@/constants/docs'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { docsPagePath } from '@/constants/docs-nav'
import { SITE_STEPS_CLASS, SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import { SITE_ASK_PATH } from '@/constants/site-ask'
import {
  SITE_SECURITY_FACTS,
  SITE_SECURITY_FRESH_MINUTES,
  SITE_SECURITY_HOOK_FACTS,
  SITE_SECURITY_PEOPLE_FACTS,
  SITE_SECURITY_QUESTIONS,
  SITE_SECURITY_REPORT_PATH,
  SITE_SECURITY_ROLES,
  SITE_SECURITY_SECRETS,
  SITE_SECURITY_WEBHOOKS_PATH,
} from '@/constants/site-security'
import { DOCS_SAMPLE_API_KEYS_CREATE } from '@/constants/docs-samples/api-keys.generated'
import {
  ArrowRight,
  Bug,
  HandPalm,
  HardDrives,
  Key,
  MagnifyingGlass,
  UsersThree,
  WebhooksLogo,
} from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_REPOSITORY_URL } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { Link } from 'react-router'

export function SiteSecurity() {
  return (
    <SitePage tone={FEATURE_TONES.NEUTRAL}>
      <SiteHero
        lead={m['site.security.heroLead']()}
        rest={m['site.security.heroRest']()}
        docs={docsPagePath('authentication')}
        aside={<SiteSecuritySignIn />}
      />
      <HomepageSection>
        <HomepageFacts facts={SITE_SECURITY_FACTS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={UsersThree}
          label={m['site.security.accessLabel']()}
          lead={m['site.security.accessLead']()}
          rest={m['site.security.accessRest']()}
        />
        <SiteFigure>
          <SiteSecurityScopes />
        </SiteFigure>
        <HomepageFactCards facts={SITE_SECURITY_ROLES} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Key}
          label={m['site.security.secretsLabel']()}
          lead={m['site.security.secretsLead']()}
          rest={m['site.security.secretsRest']()}
        />
        <div className={SITE_STEPS_REVERSED_CLASS}>
          <SiteFigure
            lead={m['site.security.secretsFigureLead']()}
            rest={m['site.security.secretsFigureRest']()}
          >
            <SiteSamples sample={DOCS_SAMPLE_API_KEYS_CREATE} />
          </SiteFigure>
          <HomepageFactList facts={SITE_SECURITY_SECRETS} />
        </div>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={WebhooksLogo}
          label={m['site.security.hooksLabel']()}
          lead={m['site.security.hooksLead']()}
          rest={m['site.security.hooksRest']({ count: SITE_SECURITY_FRESH_MINUTES })}
        >
          <Button asChild variant="outline" className="mt-8">
            <Link to={SITE_SECURITY_WEBHOOKS_PATH} className="group no-underline">
              {m['site.security.hooksLink']()}
              <ArrowRight className="transition-transform motion-safe:group-hover:translate-x-0.5" />
            </Link>
          </Button>
        </SiteIntro>
        <div className={SITE_STEPS_CLASS}>
          <HomepageFactList facts={SITE_SECURITY_HOOK_FACTS} />
          <SiteFigure>
            <SiteSnippet
              code={DOCS_INDEX.snippets.webhookHandler}
              language={DOCS_TS}
              caption={m['site.security.hooksCaption']()}
              copyLabel={m['site.security.copy']()}
            />
          </SiteFigure>
        </div>
      </HomepageSection>
      <SiteBand
        icon={HandPalm}
        label={m['site.security.peopleLabel']()}
        lead={m['site.security.peopleLead']()}
        rest={m['site.security.peopleRest']()}
        facts={SITE_SECURITY_PEOPLE_FACTS}
      >
        <SiteSecurityClose />
        <Button asChild variant="outline" className="text-foreground justify-self-start">
          <Link to={SITE_ASK_PATH} className="group no-underline">
            {m['site.security.peopleAskLink']()}
            <ArrowRight className="transition-transform motion-safe:group-hover:translate-x-0.5" />
          </Link>
        </Button>
      </SiteBand>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={MagnifyingGlass}
          label={m['site.security.checkLabel']()}
          lead={m['site.security.checkLead']()}
          rest={m['site.security.checkRest']()}
        >
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <a
                href={PRODUCT_REPOSITORY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="no-underline"
              >
                <BRAND_ICONS.GITHUB />
                {m['site.security.checkSource']()}
              </a>
            </Button>
            <Button asChild variant="outline">
              <Link to={SITE_SECURITY_REPORT_PATH} className="no-underline">
                <Bug />
                {m['site.security.checkReport']()}
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to={APP_PATHS.SELF_HOST} className="no-underline">
                <HardDrives />
                {m['site.security.checkHost']()}
              </Link>
            </Button>
          </div>
        </SiteIntro>
        <SiteSecurityRules />
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.security.questionsLead']()}
        rest={m['site.security.questionsRest']()}
        items={SITE_SECURITY_QUESTIONS()}
      />
    </SitePage>
  )
}
