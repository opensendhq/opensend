import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteSignposts } from '@/components/site/pages/site-signposts'
import { SiteSupportAsk } from '@/components/site/pages/site-support-ask'
import { SiteSupportKinds } from '@/components/site/pages/site-support-kinds'
import { SiteSupportStatus } from '@/components/site/pages/site-support-status'
import { SiteBand } from '@/components/site/site-band'
import { SiteContactForm } from '@/components/site/site-contact-form'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import { SITE_ASK_PATH } from '@/constants/site-ask'
import { SITE_ISSUES_URL } from '@/constants/site-repository-paths'
import {
  SITE_SUPPORT_DOCS,
  SITE_SUPPORT_REPORT,
  SITE_SUPPORT_TRACES,
  siteSupportQuestions,
} from '@/constants/site-support'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenText,
  ListMagnifyingGlass,
  Pulse,
  Sparkle,
} from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Toaster } from '@repo/ui/components/toaster'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { Link } from 'react-router'

export function SiteSupport() {
  return (
    <SitePage tone={FEATURE_TONES.NEUTRAL}>
      <Toaster />
      <SiteHero
        lead={m['site.support.heroLead']()}
        rest={m['site.support.heroRest']()}
        docs={APP_PATHS.DOCS}
        aside={<SiteContactForm />}
      />
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={BookOpenText}
          label={m['site.support.docsLabel']()}
          lead={m['site.support.docsLead']()}
          rest={m['site.support.docsRest']()}
        />
        <SiteSignposts posts={SITE_SUPPORT_DOCS} />
      </HomepageSection>
      <HomepageSection
        tone={FEATURE_TONES.VIOLET}
        className={SITE_STEPS_REVERSED_CLASS}
      >
        <SiteIntro
          icon={Sparkle}
          label={m['site.support.askLabel']()}
          lead={m['site.support.askLead']()}
          rest={m['site.support.askRest']()}
        >
          <Button asChild variant="outline" className="mt-8">
            <Link to={SITE_ASK_PATH} className="group no-underline">
              {m['site.support.askLink']()}
              <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
            </Link>
          </Button>
        </SiteIntro>
        <SiteFigure
          lead={m['site.support.askFigureLead']()}
          rest={m['site.support.askFigureRest']()}
        >
          <SiteSupportAsk />
        </SiteFigure>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ListMagnifyingGlass}
          label={m['site.support.readLabel']()}
          lead={m['site.support.readLead']()}
          rest={m['site.support.readRest']()}
        />
        <div className={SITE_STEPS_REVERSED_CLASS}>
          <SiteFigure
            lead={m['site.support.readFigureLead']()}
            rest={m['site.support.readFigureRest']()}
          >
            <SiteSupportKinds />
          </SiteFigure>
          <HomepageFactList facts={SITE_SUPPORT_TRACES} />
        </div>
      </HomepageSection>
      <SiteBand
        icon={Pulse}
        label={m['site.support.statusLabel']()}
        lead={m['site.support.statusLead']()}
        rest={m['site.support.statusRest']()}
      >
        <SiteSupportStatus />
      </SiteBand>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={BRAND_ICONS.GITHUB}
          label={m['site.support.issueLabel']()}
          lead={m['site.support.issueLead']()}
          rest={m['site.support.issueRest']()}
        >
          <Button asChild variant="outline" className="mt-8">
            <a
              href={SITE_ISSUES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="no-underline"
            >
              {m['site.support.issueLink']()}
              <ArrowUpRight />
            </a>
          </Button>
        </SiteIntro>
        <HomepageFactCards facts={SITE_SUPPORT_REPORT} />
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.support.questionsLead']()}
        rest={m['site.support.questionsRest']()}
        items={siteSupportQuestions()}
      />
    </SitePage>
  )
}
