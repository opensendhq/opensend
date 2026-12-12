import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SiteSnippet } from '@/components/site/site-snippet'
import { SiteStepCells } from '@/components/site/site-step-cells'
import { DOCS_BASH } from '@/constants/docs'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import {
  SITE_CONTRIBUTE_CLONE,
  SITE_CONTRIBUTE_CONDUCT_URL,
  SITE_CONTRIBUTE_FACTS,
  SITE_CONTRIBUTE_GUIDE_URL,
  SITE_CONTRIBUTE_ISSUE_URL,
  SITE_CONTRIBUTE_PULL_FACTS,
  SITE_CONTRIBUTE_RUN_STEPS,
  SITE_CONTRIBUTE_SECURITY_URL,
} from '@/constants/site-contribute'
import { SITE_SELF_HOST_TRIO_CLASS } from '@/constants/site-self-host'
import {
  ArrowUpRight,
  BookOpenText,
  BugBeetle,
  GitPullRequest,
  Handshake,
  Signpost,
  TerminalWindow,
} from '@phosphor-icons/react'
import { PRODUCT_REPOSITORY_URL } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { MoreLink } from '@repo/ui/components/more-link'
import { StripCard } from '@repo/ui/components/strip-card'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function SiteContribute() {
  return (
    <SitePage tone={FEATURE_TONES.NEUTRAL}>
      <SiteHero
        lead={m['site.contribute.heroLead']()}
        rest={m['site.contribute.heroRest']()}
        actions={
          <>
            <Button asChild size="lg">
              <a
                href={PRODUCT_REPOSITORY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="no-underline"
              >
                {m['site.contribute.repository']()}
                <ArrowUpRight />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a
                href={SITE_CONTRIBUTE_GUIDE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="no-underline"
              >
                <BookOpenText />
                {m['site.contribute.guide']()}
              </a>
            </Button>
          </>
        }
        aside={
          <SiteSnippet
            code={SITE_CONTRIBUTE_CLONE}
            language={DOCS_BASH}
            caption={m['site.contribute.terminal']()}
            copyLabel={m['site.contribute.copy']()}
          />
        }
      />
      <HomepageSection>
        <HomepageFacts facts={SITE_CONTRIBUTE_FACTS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={TerminalWindow}
          label={m['site.contribute.runLabel']()}
          lead={m['site.contribute.runLead']()}
          rest={m['site.contribute.runRest']()}
        />
        <SiteStepCells steps={SITE_CONTRIBUTE_RUN_STEPS} />
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.BLUE} className="bg-border grid gap-px">
        <SiteIntro
          icon={GitPullRequest}
          label={m['site.contribute.pullLabel']()}
          lead={m['site.contribute.pullLead']()}
          rest={m['site.contribute.pullRest']()}
        />
        <HomepageFacts facts={SITE_CONTRIBUTE_PULL_FACTS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Signpost}
          label={m['site.contribute.githubLabel']()}
          lead={m['site.contribute.githubLead']()}
          rest={m['site.contribute.githubRest']()}
        >
          <MoreLink to={SITE_CONTRIBUTE_SECURITY_URL} external className="mt-8">
            {m['site.contribute.securityLink']()}
          </MoreLink>
        </SiteIntro>
        <ul className={cn(HOMEPAGE_INSET_CLASS, SITE_SELF_HOST_TRIO_CLASS)}>
          <li className="grid min-w-0">
            <StripCard
              ticks
              tone={FEATURE_TONES.NEUTRAL}
              label={m['site.contribute.guideLabel']()}
              mark={<BookOpenText aria-hidden />}
              title={m['site.contribute.guideTitle']()}
            >
              <p>{m['site.contribute.guideBody']()}</p>
              <MoreLink to={SITE_CONTRIBUTE_GUIDE_URL} external className="mt-3">
                {m['site.contribute.guideLink']()}
              </MoreLink>
            </StripCard>
          </li>
          <li className="grid min-w-0">
            <StripCard
              ticks
              tone={FEATURE_TONES.NEUTRAL}
              label={m['site.contribute.issuesLabel']()}
              mark={<BugBeetle aria-hidden />}
              title={m['site.contribute.issuesTitle']()}
            >
              <p>{m['site.contribute.issuesBody']()}</p>
              <MoreLink to={SITE_CONTRIBUTE_ISSUE_URL} external className="mt-3">
                {m['site.contribute.issuesLink']()}
              </MoreLink>
            </StripCard>
          </li>
          <li className="grid min-w-0">
            <StripCard
              ticks
              tone={FEATURE_TONES.NEUTRAL}
              label={m['site.contribute.conductLabel']()}
              mark={<Handshake aria-hidden />}
              title={m['site.contribute.conductTitle']()}
            >
              <p>{m['site.contribute.conductBody']()}</p>
              <MoreLink to={SITE_CONTRIBUTE_CONDUCT_URL} external className="mt-3">
                {m['site.contribute.conductLink']()}
              </MoreLink>
            </StripCard>
          </li>
        </ul>
      </HomepageSection>
    </SitePage>
  )
}
