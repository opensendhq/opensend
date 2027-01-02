import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteSignposts } from '@/components/site/pages/site-signposts'
import { SiteWayGlance } from '@/components/site/pages/site-way-glance'
import { SiteBand } from '@/components/site/site-band'
import { SiteEndStrip } from '@/components/site/site-end-strip'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SiteSnippet } from '@/components/site/site-snippet'
import { SiteSteps } from '@/components/site/site-steps'
import { DOCS_BASH } from '@/constants/docs'
import { DOCS_HOSTING_ONE_LINE } from '@/constants/docs-hosting'
import { SITE_OPERATIONS_STEP_FIGURE_CLASS } from '@/constants/site-operations'
import {
  siteSendingNoteOf,
  siteSendingToneOf,
  siteSendingWayOf,
} from '@/constants/site-sending'
import { siteWaySignposts } from '@/constants/site-way'
import type { SiteWayProps } from '@/types/interfaces/site-way'
import {
  ArrowRight,
  ArrowsLeftRight,
  Eye,
  RocketLaunch,
  SquaresFour,
  UserCheck,
} from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { MoreLink } from '@repo/ui/components/more-link'
import { Link } from 'react-router'

export function SiteWay({ page }: SiteWayProps) {
  const way = siteSendingWayOf(page.id)
  const name = way?.name() ?? ''
  const setup = way?.setup ?? APP_PATHS.SELF_HOST

  return (
    <SitePage tone={siteSendingToneOf(page.id)}>
      <SiteHero
        note={siteSendingNoteOf(page.id)}
        lead={page.hero.lead()}
        rest={page.hero.rest()}
        docs={setup}
        docsLabel={m['site.way.setupLink']()}
        ownServer
        tag={page.tag}
        aside={<SiteWayGlance page={page} />}
      />
      <HomepageSection>
        <HomepageFacts facts={page.facts} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Eye}
          label={m['site.way.seeLabel']()}
          lead={page.see.lead()}
          rest={page.see.rest()}
        />
        <SiteSteps
          steps={page.steps}
          label={m['site.way.seeSteps']()}
          tallest={page.tallest}
          figures={Object.fromEntries(
            page.steps.map(({ id, figure: Figure }) => [
              id,
              <div key={id} className={SITE_OPERATIONS_STEP_FIGURE_CLASS}>
                <Figure />
              </div>,
            ]),
          )}
        />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ArrowsLeftRight}
          label={m['site.way.splitLabel']()}
          lead={page.split.lead()}
          rest={page.split.rest()}
        />
        <HomepageFactCards facts={page.parts} className="lg:grid-cols-3" />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px lg:grid-cols-2">
        <SiteIntro
          icon={UserCheck}
          label={m['site.way.fitLabel']()}
          lead={page.fit.lead()}
          rest={page.fit.rest()}
        >
          <MoreLink to={APP_PATHS.HOSTING_CHOICE} className="mt-8">
            {m['site.engine.fitsLink']()}
          </MoreLink>
        </SiteIntro>
        <HomepageFactList facts={page.fits} />
      </HomepageSection>
      <SiteBand
        icon={RocketLaunch}
        label={m['site.way.startLabel']()}
        lead={page.start.lead()}
        rest={page.start.rest()}
        facts={page.path}
      >
        <div className="text-foreground grid min-w-0 gap-5">
          <SiteSnippet
            code={DOCS_HOSTING_ONE_LINE}
            language={DOCS_BASH}
            caption={m['site.selfHost.heroTerminal']()}
            copyLabel={m['site.selfHost.heroCopy']()}
            className="shadow-overlay"
          />
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to={APP_PATHS.SELF_HOST} className="group no-underline">
                {m['homepage.selfHost.selfButton']()}
                <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="text-foreground">
              <Link to={setup} className="no-underline">
                {m['site.way.setupLink']()}
              </Link>
            </Button>
          </div>
        </div>
      </SiteBand>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={SquaresFour}
          label={m['site.way.comesLabel']()}
          lead={page.comes.lead()}
          rest={page.comes.rest()}
        />
        <SiteSignposts posts={siteWaySignposts(page.features)} />
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.platform.questionsLead']()}
        rest={m['site.way.questionsRest']({ name })}
        items={page.questions()}
      />
      {page.source ? (
        <SiteEndStrip line={page.source.line()}>
          <MoreLink to={page.source.url} external>
            {page.source.link()}
          </MoreLink>
        </SiteEndStrip>
      ) : null}
    </SitePage>
  )
}
