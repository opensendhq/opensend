import { DocsBlocks } from '@/components/docs/docs-blocks'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageHostChips } from '@/components/homepage/homepage-host-chips'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteSelfHostServices } from '@/components/site/pages/site-self-host-services'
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
import { docsPagePath } from '@/constants/docs-nav'
import { DOCS_HOSTING_ONE_LINE, DOCS_PAGE_HOSTING } from '@/constants/docs-pages-hosting'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { HOMEPAGE_PROVIDER_LINKS } from '@/constants/homepage-site'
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
import {
  ArrowRight,
  CheckCircle,
  Cloud,
  Cube,
  DownloadSimple,
  Engine,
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
import { DASHBOARD_SERVER_CLOUDFLARE_NAME } from '@/constants/dashboard-server'
import { APP_NAME } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { siteServerHas, siteServerOut } from '@/constants/site-changelog-npm'
import {
  SITE_SERVER_ENGINE_VERSION,
  SITE_SERVER_OPEN_EMAIL_VERSION,
} from '@/constants/site-changelog-server'
import { m } from '@repo/messages/paraglide/messages'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { MoreLink } from '@repo/ui/components/more-link'
import { StripCard } from '@repo/ui/components/strip-card'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { EASED_UNDERLINE_CLASS } from '@repo/ui/constants/ui'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function SiteSelfHost() {
  const platform = HOMEPAGE_PROVIDER_LINKS.find((link) => link.to)
  const guide = docsPagePath(DOCS_PAGE_HOSTING.slug)
  const openEmailOut = siteServerHas(SITE_SERVER_OPEN_EMAIL_VERSION)
  const engineOut = siteServerHas(SITE_SERVER_ENGINE_VERSION)

  return (
    <SitePage tone={FEATURE_TONES.NEUTRAL}>
      <SiteHero
        lead={m['site.selfHost.heroLead']()}
        rest={m['site.selfHost.heroRest']()}
        docs={guide}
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
              mark={<Cube aria-hidden />}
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
          {engineOut
            ? m['site.selfHost.installNoteOut']({
                version: siteServerOut(),
                platform: APP_NAME,
                openEmail: OPEN_EMAIL_NAME,
              })
            : m['site.selfHost.installNote']({ platform: APP_NAME })}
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
          rest={(openEmailOut ? m['site.selfHost.waysRestOpenEmail'] : m['site.selfHost.waysRest'])(
            {
              platform: APP_NAME,
              openEmail: OPEN_EMAIL_NAME,
              cloudflare: DASHBOARD_SERVER_CLOUDFLARE_NAME,
            },
          )}
        />
        <ul className={cn(HOMEPAGE_INSET_CLASS, SITE_SELF_HOST_PAIR_CLASS)}>
          <li className="grid min-w-0">
            <StripCard
              ticks
              label={m['site.selfHost.wayNow']()}
              mark={<CheckCircle aria-hidden />}
              title={m['homepage.selfHost.withPlatformTitle']({ platform: APP_NAME })}
            >
              <p>{m['homepage.selfHost.withPlatformLine']({ platform: APP_NAME })}</p>
              {platform?.to ? (
                <Link
                  to={platform.to}
                  className={cn(
                    'text-foreground group mt-3 inline-flex items-center gap-1.5 text-[14px] font-medium',
                    EASED_UNDERLINE_CLASS,
                  )}
                >
                  {m['site.selfHost.wayPlatformLink']({ platform: APP_NAME })}
                  <ArrowRight
                    aria-hidden
                    className="size-3.5 transition-hover motion-safe:group-hover:translate-x-0.5"
                  />
                </Link>
              ) : null}
            </StripCard>
          </li>
          <li className="grid min-w-0">
            <StripCard
              ticks
              tone={engineOut ? undefined : FEATURE_TONES.NEUTRAL}
              label={
                engineOut
                  ? m['site.selfHost.waySince']({ version: SITE_SERVER_ENGINE_VERSION })
                  : m['homepage.menu.soon']()
              }
              mark={engineOut ? <CheckCircle aria-hidden /> : <Engine aria-hidden />}
              title={m['homepage.selfHost.engineTitle']()}
            >
              {m['homepage.selfHost.engineLine']({ platform: APP_NAME })}
            </StripCard>
          </li>
          <li className="grid min-w-0">
            <StripCard
              ticks
              tone={openEmailOut ? undefined : FEATURE_TONES.NEUTRAL}
              label={
                openEmailOut
                  ? m['site.selfHost.waySince']({ version: SITE_SERVER_OPEN_EMAIL_VERSION })
                  : m['homepage.menu.soon']()
              }
              mark={openEmailOut ? <CheckCircle aria-hidden /> : <PaperPlaneTilt aria-hidden />}
              title={m['homepage.selfHost.withPlatformTitle']({ platform: OPEN_EMAIL_NAME })}
            >
              {m['homepage.selfHost.openEmailLine']({ name: OPEN_EMAIL_NAME })}
            </StripCard>
          </li>
          <li className="grid min-w-0">
            <StripCard
              ticks
              tone={FEATURE_TONES.NEUTRAL}
              label={m['homepage.menu.soon']()}
              mark={<LanguageMark language="cloudflare" />}
              title={m['homepage.selfHost.withPlatformTitle']({
                platform: DASHBOARD_SERVER_CLOUDFLARE_NAME,
              })}
            >
              {m['homepage.selfHost.cloudflareLine']()}
            </StripCard>
          </li>
        </ul>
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
        <SiteSelfHostServices className="shadow-overlay" />
      </SiteBand>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Equals}
          label={m['site.selfHost.sameLabel']()}
          lead={m['site.selfHost.sameLead']()}
          rest={m['site.selfHost.sameRest']()}
        />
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
          <SiteSamples method="workspace.get" />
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
