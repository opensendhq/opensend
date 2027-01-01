import { DocsBlocks } from '@/components/docs/docs-blocks'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageHostChips } from '@/components/homepage/homepage-host-chips'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteSelfHostServices } from '@/components/site/pages/site-self-host-services'
import { SiteSendingWays } from '@/components/site/pages/site-sending-ways'
import { SiteBand } from '@/components/site/site-band'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SiteSamples } from '@/components/site/site-samples'
import { SiteSnippet } from '@/components/site/site-snippet'
import { SiteStepCells } from '@/components/site/site-step-cells'
import { SiteSteps } from '@/components/site/site-steps'
import { DOCS_BASH } from '@/constants/docs'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_HOSTING_ONE_LINE } from '@/constants/docs-hosting'
import { docsPagePath } from '@/constants/docs-nav'
import { HOMEPAGE_INSET_CLASS, HOMEPAGE_SIGN_IN_PATH } from '@/constants/homepage'
import {
  SITE_SELF_HOST_FACTS,
  SITE_SELF_HOST_OFF_FACTS,
  SITE_SELF_HOST_PAIR_CLASS,
  SITE_SELF_HOST_PATH_STEPS,
  SITE_SELF_HOST_SETUP_FACTS,
  SITE_SELF_HOST_STEP_IDS,
  SITE_SELF_HOST_STEPS,
  SITE_SELF_HOST_TRIO_CLASS,
  siteSelfHostDomain,
  siteSelfHostQuestions,
  siteSelfHostSecret,
  siteSelfHostServer,
  siteSelfHostServices,
} from '@/constants/site-self-host'
import { siteServices, siteServicesIn, siteServicesNoted } from '@/constants/site-services'
import {
  ArrowRight,
  Cloud,
  DownloadSimple,
  Equals,
  HardDrives,
  ListChecks,
  ListNumbers,
  MagnifyingGlass,
  Package,
  PaperPlaneTilt,
  PlugsConnected,
  TerminalWindow,
} from '@phosphor-icons/react'
import { DOCS_HOSTED_SAMPLE_WORKSPACE_GET } from '@/constants/docs-samples/hosted.generated'
import { APP_NAME } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_ENGINE_NAME } from '@repo/api/constants/product-config'
import { PRODUCT_IMAGE_VERSION } from '@repo/api/constants/server-package'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { MoreLink } from '@repo/ui/components/more-link'
import { StripCard } from '@repo/ui/components/strip-card'
import { COMPANY_ICONS } from '@repo/ui/constants/company-icons'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function SiteSelfHost() {
  const guide = docsPagePath(DOCS_HEADS.HOSTING.slug)

  return (
    <SitePage tone={FEATURE_TONES.NEUTRAL}>
      <SiteHero
        lead={m['site.selfHost.heroLead']()}
        rest={m['site.selfHost.heroRest']()}
        actions={
          <>
            <Button asChild size="lg">
              <Link to={guide} className="group no-underline">
                {m['site.selfHost.installGuide']()}
                <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to={HOMEPAGE_SIGN_IN_PATH} className="no-underline">
                <Cloud />
                {m['homepage.selfHost.cloudButton']()}
              </Link>
            </Button>
          </>
        }
        aside={
          <SiteSnippet
            code={DOCS_HOSTING_ONE_LINE}
            language={DOCS_BASH}
            caption={m['site.selfHost.heroTerminal']()}
            copyLabel={m['site.selfHost.heroCopy']()}
          />
        }
      />
      <HomepageSection>
        <HomepageFacts facts={SITE_SELF_HOST_FACTS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ListNumbers}
          label={m['site.selfHost.pathLabel']()}
          lead={m['site.selfHost.pathLead']()}
          rest={m['site.selfHost.pathRest']()}
        >
          <MoreLink to={guide} className="mt-8">
            {m['site.selfHost.installGuide']()}
          </MoreLink>
        </SiteIntro>
        <SiteStepCells steps={SITE_SELF_HOST_PATH_STEPS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={DownloadSimple}
          label={m['site.selfHost.installLabel']()}
          lead={m['site.selfHost.installLead']()}
          rest={m['site.selfHost.installRest']()}
        >
          <MoreLink to={APP_PATHS.CONTRIBUTE} className="mt-8">
            {m['site.selfHost.contributeLink']()}
          </MoreLink>
        </SiteIntro>
        <ul className={cn(HOMEPAGE_INSET_CLASS, SITE_SELF_HOST_TRIO_CLASS)}>
          <li className="grid min-w-0">
            <StripCard
              ticks
              tone={FEATURE_TONES.NEUTRAL}
              label={m['site.selfHost.installLineLabel']()}
              mark={<TerminalWindow aria-hidden />}
              title={m['site.selfHost.installLineTitle']()}
            >
              <p>{m['site.selfHost.installLineBody']()}</p>
              <MoreLink to={guide} className="mt-3">
                {m['site.selfHost.installGuide']()}
              </MoreLink>
            </StripCard>
          </li>
          <li className="grid min-w-0">
            <StripCard
              ticks
              tone={FEATURE_TONES.NEUTRAL}
              label={m['site.selfHost.installBootLabel']()}
              mark={<Cloud aria-hidden />}
              title={m['site.selfHost.installBootTitle']()}
            >
              <p>{m['site.selfHost.installBootBody']()}</p>
              <HomepageHostChips className="text-foreground mt-4" />
            </StripCard>
          </li>
          <li className="grid min-w-0">
            <StripCard
              ticks
              tone={FEATURE_TONES.NEUTRAL}
              label={m['site.selfHost.installDockerLabel']()}
              mark={<COMPANY_ICONS.DOCKER aria-hidden />}
              title={m['site.selfHost.installDockerTitle']()}
            >
              <p>{m['site.selfHost.installDockerBody']()}</p>
            </StripCard>
          </li>
        </ul>
        <p
          className={cn(
            HOMEPAGE_INSET_CLASS,
            'bg-background text-muted-foreground py-5 text-[13px] leading-5',
          )}
        >
          {m['site.selfHost.installNoteOut']({
            version: PRODUCT_IMAGE_VERSION,
            services: siteServicesIn(PRODUCT_IMAGE_VERSION),
          })}
        </p>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Package}
          label={m['site.selfHost.setupLabel']()}
          lead={m['site.selfHost.setupLead']()}
          rest={m['site.selfHost.setupRest']()}
        />
        <HomepageFacts facts={SITE_SELF_HOST_SETUP_FACTS} />
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.BLUE} className="bg-border grid gap-px">
        <SiteIntro
          icon={PaperPlaneTilt}
          label={m['site.selfHost.waysLabel']()}
          lead={m['site.selfHost.waysLead']()}
          rest={siteServicesNoted(
            m['site.selfHost.waysRestServices']({
              engine: PRODUCT_ENGINE_NAME,
              platform: APP_NAME,
              services: siteServices(),
            }),
          )}
        />
        <SiteSendingWays />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ListChecks}
          label={m['site.selfHost.needsLabel']()}
          lead={m['site.selfHost.needsLead']()}
          rest={m['site.selfHost.needsRest']()}
        />
        <SiteSteps
          steps={SITE_SELF_HOST_STEPS}
          label={m['site.selfHost.needsSteps']()}
          tallest={SITE_SELF_HOST_STEP_IDS.SERVICES}
          figures={{
            [SITE_SELF_HOST_STEP_IDS.SERVER]: (
              <div className="bg-card rounded-surface shadow-raised min-w-0 border p-5">
                <DocsBlocks blocks={siteSelfHostServer()} />
              </div>
            ),
            [SITE_SELF_HOST_STEP_IDS.DOMAIN]: (
              <div className="bg-card rounded-surface shadow-raised min-w-0 border p-5">
                <DocsBlocks blocks={siteSelfHostDomain()} />
              </div>
            ),
            [SITE_SELF_HOST_STEP_IDS.SECRET]: (
              <div className="bg-card rounded-surface shadow-raised min-w-0 border p-5">
                <DocsBlocks blocks={siteSelfHostSecret()} />
              </div>
            ),
            [SITE_SELF_HOST_STEP_IDS.SERVICES]: (
              <div className="bg-card rounded-surface shadow-raised min-w-0 border p-5">
                <DocsBlocks blocks={siteSelfHostServices()} />
              </div>
            ),
          }}
        />
      </HomepageSection>
      <SiteBand
        icon={PlugsConnected}
        label={m['site.selfHost.connectedLabel']()}
        lead={m['site.selfHost.connectedLead']()}
        rest={m['site.selfHost.connectedRest']()}
        facts={SITE_SELF_HOST_OFF_FACTS}
      >
        <SiteSelfHostServices linked />
      </SiteBand>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Equals}
          label={m['site.selfHost.sameLabel']()}
          lead={m['site.selfHost.sameLead']()}
          rest={m['site.selfHost.sameRest']()}
        >
          <MoreLink to={APP_PATHS.HOSTING_CHOICE} className="mt-8">
            {m['site.selfHost.sameLink']()}
          </MoreLink>
        </SiteIntro>
        <ul className={cn(HOMEPAGE_INSET_CLASS, SITE_SELF_HOST_PAIR_CLASS)}>
          <li className="grid min-w-0">
            <StripCard
              ticks
              label={m['site.selfHost.sameCloudLabel']()}
              mark={<Cloud aria-hidden />}
              title={m['site.selfHost.sameCloudTitle']()}
            >
              {m['site.selfHost.sameCloudBody']()}
            </StripCard>
          </li>
          <li className="grid min-w-0">
            <StripCard
              ticks
              tone={FEATURE_TONES.NEUTRAL}
              label={m['site.selfHost.sameServerLabel']()}
              mark={<HardDrives aria-hidden />}
              title={m['site.selfHost.sameServerTitle']()}
            >
              {m['site.selfHost.sameServerBody']()}
            </StripCard>
          </li>
        </ul>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={MagnifyingGlass}
          label={m['site.selfHost.checkLabel']()}
          lead={m['site.selfHost.checkLead']()}
          rest={m['site.selfHost.checkRest']()}
        />
        <SiteFigure
          lead={m['site.selfHost.checkFigureLead']()}
          rest={m['site.selfHost.checkFigureRest']()}
        >
          <SiteSamples sample={DOCS_HOSTED_SAMPLE_WORKSPACE_GET} />
        </SiteFigure>
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.selfHost.questionsLead']()}
        rest={m['site.selfHost.questionsRest']()}
        items={siteSelfHostQuestions()}
      />
    </SitePage>
  )
}
