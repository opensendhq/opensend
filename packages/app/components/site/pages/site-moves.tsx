import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteMovePrompt } from '@/components/site/pages/site-move-prompt'
import { SiteMovesCards } from '@/components/site/pages/site-moves-cards'
import { SiteMovesWay } from '@/components/site/pages/site-moves-way'
import { SiteBand } from '@/components/site/site-band'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SiteSnippet } from '@/components/site/site-snippet'
import { SiteStepCells } from '@/components/site/site-step-cells'
import { DOCS_BASH } from '@/constants/docs'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_MOVE_FILE_RUN, docsMoveInstall } from '@/constants/docs-moves'
import { docsPagePath } from '@/constants/docs-nav'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { SITE_STEPS_CLASS } from '@/constants/site'
import {
  SITE_MOVES_FILE_FACTS,
  SITE_MOVES_STEPS,
  siteMovesHead,
  siteMovesQuestions,
  siteMovesRows,
} from '@/constants/site-moves'
import { siteMovePromptSteps } from '@/lib/site-move'
import {
  ArrowsLeftRight,
  FileCsv,
  Robot,
  Signpost,
  Table,
} from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function SiteMoves() {
  const guide = docsPagePath(DOCS_HEADS.MIGRATE.slug)

  return (
    <SitePage tone={FEATURE_TONES.NEUTRAL}>
      <SiteHero
        lead={m['site.moves.heroLead']()}
        rest={m['site.moves.heroRest']()}
        docs={guide}
        tag={{ icon: Signpost, label: m['site.moves.heroTag']() }}
      />
      <HomepageSection>
        <SiteMovesCards />
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.BLUE} className="bg-border grid gap-px">
        <SiteIntro
          icon={ArrowsLeftRight}
          label={m['site.move.stepsLabel']()}
          lead={m['site.moves.stepsLead']()}
          rest={m['site.moves.stepsRest']()}
        />
        <SiteStepCells steps={SITE_MOVES_STEPS} />
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.GREEN} className="bg-border grid gap-px">
        <SiteIntro
          icon={Table}
          label={m['site.move.bringsLabel']()}
          lead={m['site.moves.tableLead']()}
          rest={m['site.moves.tableRest']()}
        />
        <div className={cn(HOMEPAGE_INSET_CLASS, 'bg-background min-w-0 py-10 lg:py-12')}>
          <ResponsiveTable
            wide
            label={m['site.moves.tableLabel']()}
            head={siteMovesHead()}
            rows={siteMovesRows()}
            cell={(value, column) => (column === 0 ? value : <SiteMovesWay way={value} />)}
          />
        </div>
      </HomepageSection>
      <SiteBand
        icon={Robot}
        tone={FEATURE_TONES.BLUE}
        label={m['site.moves.agentLabel']()}
        lead={m['site.move.promptLead']()}
        rest={m['site.move.promptRest']()}
      >
        <SiteMovePrompt
          lead={m['site.moves.promptTask']({ product: PRODUCT_NAME })}
          steps={siteMovePromptSteps(m['site.moves.promptProvider'](), guide)}
          className="shadow-overlay"
        />
      </SiteBand>
      <HomepageSection tone={FEATURE_TONES.VIOLET} className="bg-border grid gap-px">
        <SiteIntro
          icon={FileCsv}
          label={m['site.moves.fileLabel']()}
          lead={m['site.moves.fileLead']()}
          rest={m['site.moves.fileRest']()}
        />
        <div className={SITE_STEPS_CLASS}>
          <HomepageFactList facts={SITE_MOVES_FILE_FACTS} />
          <SiteFigure>
            <SiteSnippet
              code={[docsMoveInstall().code, DOCS_MOVE_FILE_RUN].join('\n\n')}
              language={DOCS_BASH}
              caption={m['site.move.noCaption']()}
              copyLabel={m['common.actions.copy']()}
            />
            <MoreLink to={guide} className="justify-self-start">
              {m['site.moves.fileLink']()}
            </MoreLink>
          </SiteFigure>
        </div>
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.migrate.questionsLead']()}
        rest={m['site.migrate.questionsRest']()}
        items={siteMovesQuestions()}
      />
    </SitePage>
  )
}
