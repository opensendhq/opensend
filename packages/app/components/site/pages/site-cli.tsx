import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughPicture } from '@/components/docs/docs-walkthrough-picture'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteCliClients } from '@/components/site/pages/site-cli-clients'
import { SiteCliGroups } from '@/components/site/pages/site-cli-groups'
import { SiteBand } from '@/components/site/site-band'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SiteSnippet } from '@/components/site/site-snippet'
import { SiteSteps } from '@/components/site/site-steps'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { docsPagePath } from '@/constants/docs-nav'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import { DOCS_CLI_RELEASE_FILE } from '@/constants/docs-snippets'
import { HOMEPAGE_CODE_CHIP_CLASS } from '@/constants/homepage'
import { SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import {
  SITE_CLI_EXIT_HEAD,
  SITE_CLI_EXIT_ROWS,
  SITE_CLI_HERO,
  SITE_CLI_INSTALL,
  SITE_CLI_JOB_FACTS,
  SITE_CLI_PROFILE_FACTS,
  SITE_CLI_SIGN_IN_STEP,
  SITE_CLI_STEP_IDS,
  SITE_CLI_STEPS,
  siteCliPrints,
  siteCliQuestions,
} from '@/constants/site-cli'
import { siteCliCommandCount, siteCliFacts, siteCliGroups } from '@/lib/site-cli'
import {
  ArrowsSplit,
  GithubLogo,
  ListDashes,
  Robot,
  TerminalWindow,
  UserSwitch,
} from '@phosphor-icons/react'
import { DASHBOARD_CLI_SESSION_IDS } from '@repo/api/constants/dashboard-cli-sessions'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'
import { TerminalFigure } from '@repo/ui/components/terminal-figure'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { Suspense } from 'react'

export function SiteCli() {
  const commands = siteCliCommandCount()

  return (
    <SitePage tone={FEATURE_TONES.BLUE}>
      <SiteHero
        lead={m['site.cli.heroLead']()}
        rest={m['site.cli.heroRest']()}
        docs={docsPagePath(DOCS_HEADS.CLI.slug)}
        aside={
          <TerminalFigure
            sessions={SITE_CLI_HERO}
            label={m['site.cli.heroWindow']()}
            compact
            className="shadow-raised"
          />
        }
      />
      <HomepageSection>
        <HomepageFacts facts={siteCliFacts()} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={TerminalWindow}
          label={m['site.cli.startLabel']()}
          lead={m['site.cli.startLead']()}
          rest={m['site.cli.startRest']()}
        />
        <SiteSteps
          steps={SITE_CLI_STEPS}
          label={m['site.cli.startSteps']()}
          tallest={SITE_CLI_STEP_IDS.SEND}
          figures={{
            [SITE_CLI_STEP_IDS.INSTALL]: (
              <SiteSnippet
                code={SITE_CLI_INSTALL}
                language={CODE_LANGUAGES.BASH}
                caption={m['site.cli.installCaption']()}
                copyLabel={m['app.codeFigure.copyCommand']()}
              />
            ),
            [SITE_CLI_STEP_IDS.SIGN_IN]: (
              <Suspense fallback={<DocsSceneWindow scene={DOCS_SCENES.AUTHORIZE_CLI} />}>
                <DocsWalkthroughPicture
                  scene={DOCS_SCENES.AUTHORIZE_CLI}
                  mark={DOCS_SCENE_MARKS.AUTHORIZE_ALLOW}
                  step={SITE_CLI_SIGN_IN_STEP}
                />
              </Suspense>
            ),
            [SITE_CLI_STEP_IDS.SEND]: (
              <TerminalFigure
                className="shadow-raised"
                sessions={siteCliPrints(DASHBOARD_CLI_SESSION_IDS.DRY_RUN)}
                label={m['site.cli.sendWindow']()}
              />
            ),
            [SITE_CLI_STEP_IDS.LOGS]: (
              <TerminalFigure
                className="shadow-raised"
                sessions={siteCliPrints(DASHBOARD_CLI_SESSION_IDS.LOGS)}
                label={m['site.cli.logsWindow']()}
              />
            ),
          }}
        />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ArrowsSplit}
          label={m['site.cli.outputLabel']()}
          lead={m['site.cli.outputLead']()}
          rest={m['site.cli.outputRest']()}
        />
        <SiteFigure lead={m['site.cli.outputFigureLead']()} rest={m['site.cli.outputFigureRest']()}>
          <div className="grid min-w-0 items-start gap-4 lg:grid-cols-2">
            <TerminalFigure
              className="shadow-raised"
              sessions={siteCliPrints(
                DASHBOARD_CLI_SESSION_IDS.TABLE,
                DASHBOARD_CLI_SESSION_IDS.MISSING,
              )}
              label={m['site.cli.tableWindow']()}
            />
            <TerminalFigure
              className="shadow-raised"
              sessions={siteCliPrints(DASHBOARD_CLI_SESSION_IDS.JSON)}
              label={m['site.cli.jsonWindow']()}
            />
          </div>
          <ResponsiveTable
            label={m['site.cli.exitTable']()}
            head={SITE_CLI_EXIT_HEAD()}
            rows={SITE_CLI_EXIT_ROWS()}
            cell={(value, column) =>
              column < 2 ? <code className={HOMEPAGE_CODE_CHIP_CLASS}>{value}</code> : value
            }
          />
        </SiteFigure>
      </HomepageSection>
      <SiteBand
        icon={GithubLogo}
        label={m['site.cli.jobLabel']()}
        lead={m['site.cli.jobLead']()}
        rest={m['site.cli.jobRest']()}
        facts={SITE_CLI_JOB_FACTS}
      >
        <SiteSnippet
          code={DOCS_INDEX.snippets.cliRelease}
          language={CODE_LANGUAGES.YAML}
          caption={DOCS_CLI_RELEASE_FILE}
          copyLabel={m['site.cli.jobCopy']()}
          className="text-foreground shadow-overlay"
        />
      </SiteBand>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={UserSwitch}
          label={m['site.cli.profilesLabel']()}
          lead={m['site.cli.profilesLead']()}
          rest={m['site.cli.profilesRest']()}
        />
        <div className={SITE_STEPS_REVERSED_CLASS}>
          <SiteFigure>
            <TerminalFigure
              className="shadow-raised"
              sessions={siteCliPrints(
                DASHBOARD_CLI_SESSION_IDS.PROFILES,
                DASHBOARD_CLI_SESSION_IDS.SWITCH,
              )}
              label={m['site.cli.profilesWindow']()}
            />
          </SiteFigure>
          <HomepageFactList facts={SITE_CLI_PROFILE_FACTS} />
        </div>
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.VIOLET} className="bg-border grid gap-px">
        <SiteIntro
          icon={Robot}
          label={m['site.cli.agentsLabel']()}
          lead={m['site.cli.agentsLead']()}
          rest={m['site.cli.agentsRest']({ command: DOCS_FACTS.cli.mcpServe })}
        />
        <SiteCliClients />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ListDashes}
          label={m['site.cli.groupsLabel']()}
          lead={m['site.cli.groupsLead']({ count: commands, groups: siteCliGroups().length })}
          rest={m['site.cli.groupsRest']()}
        >
          <MoreLink to={docsPagePath(DOCS_HEADS.CLI_COMMANDS.slug)} className="mt-8">
            {m['site.cli.groupsLink']()}
          </MoreLink>
        </SiteIntro>
        <SiteCliGroups />
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.cli.questionsLead']()}
        rest={m['site.cli.questionsRest']()}
        items={siteCliQuestions(commands)}
      />
    </SitePage>
  )
}
