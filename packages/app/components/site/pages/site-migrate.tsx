import { DocsBlocks } from '@/components/docs/docs-blocks'
import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteBand } from '@/components/site/site-band'
import { SiteEndStrip } from '@/components/site/site-end-strip'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SiteMethods } from '@/components/site/site-methods'
import { SitePage } from '@/components/site/site-page'
import { SiteSamples } from '@/components/site/site-samples'
import { SiteSnippet } from '@/components/site/site-snippet'
import { SiteSteps } from '@/components/site/site-steps'
import { DOCS_TS } from '@/constants/docs'
import { docsPagePath } from '@/constants/docs-nav'
import { DOCS_RESEND_VERIFY } from '@/constants/docs-snippets'
import { HOMEPAGE_COMPARE_RESEND } from '@/constants/homepage-compare'
import { SITE_STEPS_CLASS, SITE_TABLE_CLASS } from '@/constants/site'
import {
  SITE_MIGRATE_BRINGS,
  SITE_MIGRATE_DIFFERENCES,
  SITE_MIGRATE_DOMAIN,
  SITE_MIGRATE_FACTS,
  SITE_MIGRATE_HOOK_FACTS,
  SITE_MIGRATE_IMPORT_FACTS,
  SITE_MIGRATE_NODE,
  SITE_MIGRATE_SETTINGS,
  SITE_MIGRATE_STEP_IDS,
  SITE_MIGRATE_STEPS,
  siteMigrateQuestions,
} from '@/constants/site-migrate'
import { SITE_MOVE_CARD_CLASS } from '@/constants/site-move'
import {
  SITE_OPERATIONS_SAMPLES_CLASS,
  SITE_OPERATIONS_STEP_FIGURE_CLASS,
} from '@/constants/site-operations'
import { SITE_MIGRATE_SOURCE } from '@/constants/site-pages'
import { DOCS_SAMPLE_API_KEYS_ENROLL } from '@/constants/docs-samples/api-keys.generated'
import { DOCS_SAMPLE_IMPORTS_INSPECT } from '@/constants/docs-samples/imports.generated'
import { ArrowsLeftRight, DownloadSimple, NotEquals, WebhooksLogo } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteMigrate() {
  return (
    <SitePage tone={FEATURE_TONES.NEUTRAL}>
      <SiteHero
        lead={m['site.migrate.heroLead']()}
        rest={m['site.migrate.heroRest']()}
        docs={docsPagePath(SITE_MIGRATE_SOURCE)}
        tag={{ brand: SITE_MIGRATE_SOURCE, label: HOMEPAGE_COMPARE_RESEND.name }}
        aside={
          <SiteSnippet
            code={SITE_MIGRATE_NODE}
            language={DOCS_TS}
            caption={m['site.migrate.heroCaption']()}
            copyLabel={m['site.migrate.copy']()}
          />
        }
      />
      <HomepageSection>
        <HomepageFacts facts={SITE_MIGRATE_FACTS} />
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.BLUE} className="bg-border grid gap-px">
        <SiteIntro
          icon={ArrowsLeftRight}
          label={m['site.migrate.movesLabel']()}
          lead={m['site.migrate.movesLead']()}
          rest={m['site.migrate.movesRest']()}
        />
        <SiteSteps
          steps={SITE_MIGRATE_STEPS}
          label={m['site.migrate.movesSteps']()}
          figures={{
            [SITE_MIGRATE_STEP_IDS.ADDRESS]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_CLASS}>
                <div className={SITE_TABLE_CLASS}>
                  <DocsBlocks blocks={SITE_MIGRATE_SETTINGS} />
                </div>
              </div>
            ),
            [SITE_MIGRATE_STEP_IDS.KEYS]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_CLASS}>
                <SiteSamples sample={DOCS_SAMPLE_API_KEYS_ENROLL} className={SITE_OPERATIONS_SAMPLES_CLASS} />
              </div>
            ),
            [SITE_MIGRATE_STEP_IDS.IMPORT]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_CLASS}>
                <SiteSamples sample={DOCS_SAMPLE_IMPORTS_INSPECT} className={SITE_OPERATIONS_SAMPLES_CLASS} />
              </div>
            ),
            [SITE_MIGRATE_STEP_IDS.DOMAIN]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_CLASS}>
                <div className={SITE_MOVE_CARD_CLASS}>
                  <DocsBlocks blocks={SITE_MIGRATE_DOMAIN} />
                </div>
              </div>
            ),
          }}
        />
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.GREEN} className="bg-border grid gap-px">
        <SiteIntro
          icon={DownloadSimple}
          label={m['site.migrate.bringsLabel']()}
          lead={m['site.migrate.bringsLead']()}
          rest={m['site.migrate.bringsRest']()}
        />
        <div className={SITE_STEPS_CLASS}>
          <HomepageFactList facts={SITE_MIGRATE_IMPORT_FACTS} />
          <SiteFigure
            lead={m['site.migrate.bringsFigureLead']()}
            rest={m['site.migrate.bringsFigureRest']()}
          >
            <div className={SITE_TABLE_CLASS}>
              <DocsBlocks blocks={SITE_MIGRATE_BRINGS} />
            </div>
          </SiteFigure>
        </div>
      </HomepageSection>
      <SiteMethods resources={['imports']} />
      <SiteBand
        icon={WebhooksLogo}
        tone={FEATURE_TONES.BLUE}
        label={m['site.migrate.hooksLabel']()}
        lead={m['site.migrate.hooksLead']()}
        rest={m['site.migrate.hooksRest']()}
        facts={SITE_MIGRATE_HOOK_FACTS}
      >
        <SiteSnippet
          code={DOCS_RESEND_VERIFY}
          language={DOCS_TS}
          caption={m['site.migrate.hooksCaption']()}
          copyLabel={m['site.migrate.copy']()}
          className="text-foreground shadow-overlay"
        />
      </SiteBand>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={NotEquals}
          label={m['site.migrate.differLabel']()}
          lead={m['site.migrate.differLead']()}
          rest={m['site.migrate.differRest']()}
        />
        <HomepageFactCards facts={SITE_MIGRATE_DIFFERENCES} className="lg:grid-cols-3" />
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.migrate.questionsLead']()}
        rest={m['site.migrate.questionsRest']()}
        items={siteMigrateQuestions()}
      />
      <SiteEndStrip line={m['site.migrate.endLine']()}>
        <MoreLink to={docsPagePath(SITE_MIGRATE_SOURCE)}>{m['site.migrate.endGuide']()}</MoreLink>
        <MoreLink to={APP_PATHS.MIGRATE}>{m['site.move.sourcesAll']()}</MoreLink>
      </SiteEndStrip>
    </SitePage>
  )
}
