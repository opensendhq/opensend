import { DocsBlocks } from '@/components/docs/docs-blocks'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteMoveCalls } from '@/components/site/pages/site-move-calls'
import { SiteMovePrompt } from '@/components/site/pages/site-move-prompt'
import { SiteMoveSwitch } from '@/components/site/pages/site-move-switch'
import { SiteBand } from '@/components/site/site-band'
import { SiteEndStrip } from '@/components/site/site-end-strip'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SiteSamples } from '@/components/site/site-samples'
import { SiteSnippet } from '@/components/site/site-snippet'
import { SiteSteps } from '@/components/site/site-steps'
import { DOCS_BASH, DOCS_BLOCK_KINDS } from '@/constants/docs'
import { DOCS_MOVE_READ_ON } from '@/constants/docs-moves'
import { SITE_STEPS_CLASS, SITE_STEPS_REVERSED_CLASS, SITE_TABLE_CLASS } from '@/constants/site'
import {
  SITE_MOVE_BRINGS,
  SITE_MOVE_CARD_CLASS,
  SITE_MOVE_EVENTS_CLASS,
  SITE_MOVE_HOOK_FACTS,
  SITE_MOVE_SECTIONS,
  SITE_MOVE_STEP_CLASS,
  SITE_MOVE_STEP_IDS,
} from '@/constants/site-move'
import { SITE_OPERATIONS_SAMPLES_TALL_CLASS } from '@/constants/site-operations'
import { DOCS_SAMPLE_EMAILS_SEND } from '@/constants/docs-samples/emails.generated'
import {
  siteMoveBlocks,
  siteMoveEvents,
  siteMoveFacts,
  siteMoveGuide,
  siteMovePromptSteps,
  siteMoveQuestions,
  siteMoveSteps,
  siteMoveTerminal,
} from '@/lib/site-move'
import type { SiteMovePageProps } from '@/types/interfaces/site-move'
import {
  ArrowsLeftRight,
  DownloadSimple,
  NotEquals,
  Table,
  WebhooksLogo,
} from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteMovePage({ move }: SiteMovePageProps) {
  const provider = move.head.label
  const guide = siteMoveGuide(move)

  return (
    <SitePage tone={FEATURE_TONES.NEUTRAL}>
      <SiteHero
        lead={move.lead()}
        rest={move.rest()}
        docs={guide}
        tag={{ brand: move.head.mark, label: provider }}
        aside={<SiteMoveCalls move={move} />}
      />
      <HomepageSection>
        <HomepageFacts facts={siteMoveFacts(move)} />
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.BLUE} className="bg-border grid gap-px">
        <SiteIntro
          icon={ArrowsLeftRight}
          label={m['site.move.stepsLabel']()}
          lead={m['site.move.stepsLead']()}
          rest={m['site.move.stepsRest']({ provider })}
        />
        <SiteSteps
          steps={siteMoveSteps(move)}
          label={m['site.move.stepsList']()}
          figures={{
            [SITE_MOVE_STEP_IDS.DOMAIN]: (
              <div className={SITE_MOVE_STEP_CLASS}>
                <div className={SITE_MOVE_CARD_CLASS}>
                  <DocsBlocks
                    blocks={siteMoveBlocks(move, SITE_MOVE_SECTIONS.DOMAIN, DOCS_BLOCK_KINDS.STEPS)}
                    links={move.page.links}
                  />
                </div>
              </div>
            ),
            [SITE_MOVE_STEP_IDS.SAID_NO]: (
              <div className={SITE_MOVE_STEP_CLASS}>
                <SiteSnippet
                  code={siteMoveTerminal(move)}
                  language={DOCS_BASH}
                  caption={m['site.move.noCaption']()}
                  copyLabel={m['common.actions.copy']()}
                />
              </div>
            ),
            [SITE_MOVE_STEP_IDS.CALL]: (
              <div className={SITE_MOVE_STEP_CLASS}>
                <SiteSamples
                  sample={DOCS_SAMPLE_EMAILS_SEND}
                  answer={false}
                  className={SITE_OPERATIONS_SAMPLES_TALL_CLASS}
                />
              </div>
            ),
            [SITE_MOVE_STEP_IDS.SWITCH]: (
              <div className={SITE_MOVE_STEP_CLASS}>
                <SiteMoveSwitch head={move.head} />
              </div>
            ),
          }}
        />
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.GREEN} className="bg-border grid gap-px">
        <SiteIntro
          icon={DownloadSimple}
          label={m['site.move.bringsLabel']()}
          lead={m['site.move.bringsLead']()}
          rest={m['site.move.bringsRest']({ provider })}
        />
        <div className={SITE_STEPS_CLASS}>
          <HomepageFactList facts={SITE_MOVE_BRINGS} />
          <SiteFigure>
            <div className={SITE_TABLE_CLASS}>
              <DocsBlocks
                blocks={siteMoveBlocks(move, SITE_MOVE_SECTIONS.MOVES, DOCS_BLOCK_KINDS.TABLE)}
                links={move.page.links}
              />
            </div>
            <MoreLink
              to={siteMoveGuide(move, SITE_MOVE_SECTIONS.DATA)}
              className="justify-self-start"
            >
              {m['site.move.bringsLink']()}
            </MoreLink>
          </SiteFigure>
        </div>
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.VIOLET} className="bg-border grid gap-px">
        <SiteIntro
          icon={Table}
          label={m['site.move.fieldsLabel']()}
          lead={m['site.move.fieldsLead']()}
          rest={m['site.move.fieldsRest']()}
        />
        <div className={SITE_STEPS_REVERSED_CLASS}>
          <SiteFigure>
            <div className={SITE_TABLE_CLASS}>
              <DocsBlocks
                blocks={siteMoveBlocks(move, SITE_MOVE_SECTIONS.SEND, DOCS_BLOCK_KINDS.TABLE)}
                links={move.page.links}
              />
            </div>
          </SiteFigure>
          <div className="bg-background px-6 py-10 sm:px-10 lg:pr-16">
            <div className="grid gap-6 lg:sticky lg:top-24">
              <p className="text-[19px] font-medium leading-7 tracking-[-0.02em]">
                <span className="text-foreground">{m['site.move.promptLead']()}</span>{' '}
                <span className="text-muted-foreground">{m['site.move.promptRest']()}</span>
              </p>
              <SiteMovePrompt
                lead={m['site.move.promptTask']({ provider, product: PRODUCT_NAME })}
                steps={siteMovePromptSteps(provider, guide)}
              />
            </div>
          </div>
        </div>
      </HomepageSection>
      <SiteBand
        icon={WebhooksLogo}
        tone={FEATURE_TONES.BLUE}
        label={m['site.move.hooksLabel']()}
        lead={m['site.move.hooksLead']()}
        rest={m['site.move.hooksRest']()}
        facts={SITE_MOVE_HOOK_FACTS}
      >
        <div className={SITE_MOVE_EVENTS_CLASS}>
          <DocsBlocks blocks={siteMoveEvents(move)} links={move.page.links} />
        </div>
      </SiteBand>
      <HomepageSection className={SITE_STEPS_CLASS}>
        <SiteIntro
          icon={NotEquals}
          label={m['site.move.staysLabel']()}
          lead={m['site.move.staysLead']()}
          rest={m['site.move.staysRest']({ provider })}
        />
        <div className="bg-background px-6 py-8 sm:px-10 lg:py-20 lg:pr-16">
          <DocsBlocks
            blocks={siteMoveBlocks(move, SITE_MOVE_SECTIONS.MISSING, DOCS_BLOCK_KINDS.LIST)}
            links={move.page.links}
          />
        </div>
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.migrate.questionsLead']()}
        rest={m['site.migrate.questionsRest']()}
        items={siteMoveQuestions(move)}
      />
      <SiteEndStrip line={m['site.move.sourcesLine']({ provider, date: DOCS_MOVE_READ_ON })}>
        <MoreLink to={siteMoveGuide(move, SITE_MOVE_SECTIONS.SOURCES)}>
          {m['site.move.sourcesLink']()}
        </MoreLink>
        <MoreLink to={APP_PATHS.MIGRATE}>{m['site.move.sourcesAll']()}</MoreLink>
      </SiteEndStrip>
    </SitePage>
  )
}
