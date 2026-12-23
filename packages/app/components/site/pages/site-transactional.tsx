import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteLogsEntry } from '@/components/site/pages/site-logs-entry'
import { SiteSignposts } from '@/components/site/pages/site-signposts'
import { SiteSuppressionsList } from '@/components/site/pages/site-suppressions-list'
import { SiteTransactionalFound } from '@/components/site/pages/site-transactional-found'
import { SiteTransactionalLive } from '@/components/site/pages/site-transactional-live'
import { SiteTransactionalReason } from '@/components/site/pages/site-transactional-reason'
import { SiteBuiltFor } from '@/components/site/site-built-for'
import { SiteEndStrip } from '@/components/site/site-end-strip'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SiteLetters } from '@/components/site/site-letters'
import { SitePage } from '@/components/site/site-page'
import { SiteSnippet } from '@/components/site/site-snippet'
import { SiteStacks } from '@/components/site/site-stacks'
import { SiteSteps } from '@/components/site/site-steps'
import { DOCS_TS } from '@/constants/docs'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { docsPagePath } from '@/constants/docs-nav'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { SITE_TABLE_CLASS } from '@/constants/site'
import { SITE_BUILT_FOR_IDS } from '@/constants/site-built-for'
import { SITE_LETTERS_PRODUCT, SITE_LETTERS_TEMPLATES_PATH } from '@/constants/site-letters'
import { SITE_OPERATIONS_STEP_FIGURE_CLASS } from '@/constants/site-operations'
import {
  SITE_TRANSACTIONAL_APART_FACTS,
  SITE_TRANSACTIONAL_AUTOMATIONS_PATH,
  SITE_TRANSACTIONAL_EMAIL_API_PATH,
  SITE_TRANSACTIONAL_FACTS,
  SITE_TRANSACTIONAL_FAQ_URL,
  SITE_TRANSACTIONAL_POST_PATH,
  SITE_TRANSACTIONAL_READ_ON,
  SITE_TRANSACTIONAL_RECEIPT_FILE,
  SITE_TRANSACTIONAL_SEND_FACTS,
  SITE_TRANSACTIONAL_SENDERS_URL,
  SITE_TRANSACTIONAL_SIGNPOSTS,
  SITE_TRANSACTIONAL_STEP_IDS,
  SITE_TRANSACTIONAL_STEPS,
  SITE_TRANSACTIONAL_TABLE_CLASS,
  SITE_TRANSACTIONAL_TRIAL_FILE,
  siteTransactionalKindsHead,
  siteTransactionalKindsRows,
  siteTransactionalQuestions,
} from '@/constants/site-transactional'
import {
  GitFork,
  Layout,
  MagnifyingGlass,
  PaperPlaneTilt,
  Receipt,
  SquaresFour,
} from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { CodeFileCaption } from '@repo/ui/components/code-file-caption'
import { MoreLink } from '@repo/ui/components/more-link'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function SiteTransactional() {
  return (
    <SitePage tone={FEATURE_TONES.BLUE} related={false}>
      <SiteHero
        tag={{ icon: Receipt, label: m['homepage.pages.transactionalTitle']() }}
        lead={m['site.transactional.heroLead']()}
        rest={m['site.transactional.heroRest']()}
        docs={docsPagePath('sending')}
        aside={<SiteTransactionalLive />}
      />
      <SiteBuiltFor current={SITE_BUILT_FOR_IDS.TRANSACTIONAL} />
      <HomepageSection>
        <HomepageFacts facts={SITE_TRANSACTIONAL_FACTS} />
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.AMBER}>
        <SiteIntro
          icon={Layout}
          label={m['site.transactional.lettersLabel']()}
          lead={m['site.transactional.lettersLead']()}
          rest={m['site.transactional.lettersRest']()}
        />
        <SiteLetters letters={SITE_LETTERS_PRODUCT}>
          <MoreLink to={SITE_LETTERS_TEMPLATES_PATH}>{m['site.marketing.writeLink']()}</MoreLink>
        </SiteLetters>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={PaperPlaneTilt}
          label={m['site.transactional.waysLabel']()}
          lead={m['site.transactional.waysLead']()}
          rest={m['site.transactional.waysRest']()}
        />
        <div className="bg-border grid gap-px lg:grid-cols-2">
          <SiteFigure
            lead={m['site.transactional.codeLead']()}
            rest={m['site.transactional.codeRest']()}
          >
            <SiteSnippet
              code={DOCS_INDEX.snippets.sendReceipt}
              language={DOCS_TS}
              caption={<CodeFileCaption name={SITE_TRANSACTIONAL_RECEIPT_FILE} />}
              copyLabel={m['site.transactional.copy']()}
            />
            <MoreLink to={SITE_TRANSACTIONAL_EMAIL_API_PATH}>
              {m['site.transactional.codeLink']()}
            </MoreLink>
          </SiteFigure>
          <SiteFigure
            lead={m['site.transactional.flowLead']()}
            rest={m['site.transactional.flowRest']()}
          >
            <SiteSnippet
              code={DOCS_INDEX.snippets.trialEnding}
              language={DOCS_TS}
              caption={<CodeFileCaption name={SITE_TRANSACTIONAL_TRIAL_FILE} />}
              copyLabel={m['site.transactional.copy']()}
            />
            <MoreLink to={SITE_TRANSACTIONAL_AUTOMATIONS_PATH}>
              {m['site.marketing.flowLink']()}
            </MoreLink>
          </SiteFigure>
        </div>
        <HomepageFacts facts={SITE_TRANSACTIONAL_SEND_FACTS} />
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.GREEN} className="bg-border grid gap-px">
        <SiteIntro
          icon={MagnifyingGlass}
          label={m['site.transactional.lookLabel']()}
          lead={m['site.transactional.lookLead']()}
          rest={m['site.transactional.lookRest']()}
        />
        <SiteSteps
          steps={SITE_TRANSACTIONAL_STEPS}
          label={m['site.transactional.lookSteps']()}
          tallest={SITE_TRANSACTIONAL_STEP_IDS.ASKED}
          figures={{
            [SITE_TRANSACTIONAL_STEP_IDS.FIND]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_CLASS}>
                <SiteTransactionalFound />
              </div>
            ),
            [SITE_TRANSACTIONAL_STEP_IDS.REASON]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_CLASS}>
                <SiteTransactionalReason />
              </div>
            ),
            [SITE_TRANSACTIONAL_STEP_IDS.ASKED]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_CLASS}>
                <SiteLogsEntry />
              </div>
            ),
            [SITE_TRANSACTIONAL_STEP_IDS.STOPPED]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_CLASS}>
                <SiteSuppressionsList />
              </div>
            ),
          }}
        />
      </HomepageSection>
      <HomepageSection>
        <SiteIntro
          icon={GitFork}
          label={m['site.transactional.apartLabel']()}
          lead={m['site.transactional.apartLead']()}
          rest={m['site.transactional.apartRest']()}
        />
        <div className={cn(HOMEPAGE_INSET_CLASS, SITE_TRANSACTIONAL_TABLE_CLASS)}>
          <div className={SITE_TABLE_CLASS}>
            <ResponsiveTable
              label={m['site.transactional.apartTable']()}
              head={siteTransactionalKindsHead()}
              rows={siteTransactionalKindsRows()}
            />
          </div>
        </div>
        <HomepageFacts facts={SITE_TRANSACTIONAL_APART_FACTS} className="border-t" />
      </HomepageSection>
      <SiteEndStrip
        line={m['site.transactional.sourcesLine']({ date: SITE_TRANSACTIONAL_READ_ON })}
      >
        <MoreLink to={SITE_TRANSACTIONAL_SENDERS_URL} external>
          {m['site.transactional.sourceSenders']()}
        </MoreLink>
        <MoreLink to={SITE_TRANSACTIONAL_FAQ_URL} external>
          {m['site.transactional.sourceFaq']()}
        </MoreLink>
        <MoreLink to={SITE_TRANSACTIONAL_POST_PATH}>{m['site.transactional.sourcePost']()}</MoreLink>
      </SiteEndStrip>
      <SiteStacks />
      <HomepageSection tone={FEATURE_TONES.NEUTRAL} className="bg-border grid gap-px">
        <SiteIntro
          icon={SquaresFour}
          label={m['site.transactional.moreLabel']()}
          lead={m['site.transactional.moreLead']()}
          rest={m['site.transactional.moreRest']()}
        />
        <SiteSignposts posts={SITE_TRANSACTIONAL_SIGNPOSTS} />
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.transactional.questionsLead']()}
        rest={m['site.transactional.questionsRest']()}
        items={siteTransactionalQuestions()}
      />
    </SitePage>
  )
}
