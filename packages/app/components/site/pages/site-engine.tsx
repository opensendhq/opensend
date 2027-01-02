import { DocsBlocks } from '@/components/docs/docs-blocks'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughPicture } from '@/components/docs/docs-walkthrough-picture'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteEngineRecords } from '@/components/site/pages/site-engine-records'
import { SiteEngineTalk } from '@/components/site/pages/site-engine-talk'
import { SiteHostingChoiceSources } from '@/components/site/pages/site-hosting-choice-sources'
import { SiteSendingWays } from '@/components/site/pages/site-sending-ways'
import { SiteWayFront } from '@/components/site/pages/site-way-front'
import { SiteBand } from '@/components/site/site-band'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SiteSnippet } from '@/components/site/site-snippet'
import { SiteSteps } from '@/components/site/site-steps'
import { SiteTextCard } from '@/components/site/site-text-card'
import {
  DOCS_HOSTING_ENGINE_PORT,
  DOCS_HOSTING_ENGINE_RELAY,
  DOCS_HOSTING_ENGINE_SOURCE,
} from '@/constants/docs-hosting'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import { SITE_TABLE_CLASS, SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import {
  SITE_ENGINE_ADDRESS,
  SITE_ENGINE_ANSWERS,
  SITE_ENGINE_CHOOSE_STEP,
  SITE_ENGINE_DOCS,
  SITE_ENGINE_FACTS,
  SITE_ENGINE_FITS,
  SITE_ENGINE_FROM,
  SITE_ENGINE_INSIDE,
  SITE_ENGINE_NAME_RECORDS,
  SITE_ENGINE_SETTINGS,
  SITE_ENGINE_SOURCES,
  SITE_ENGINE_SQUARE,
  SITE_ENGINE_STANDS,
  SITE_ENGINE_STEP_IDS,
  SITE_ENGINE_STEPS,
  siteEngineFloors,
  siteEngineOtherWays,
  siteEngineQuestions,
} from '@/constants/site-engine'
import {
  SITE_HOSTING_CHOICE_CHECKED,
  SITE_HOSTING_CHOICE_TABLE_CLASS,
} from '@/constants/site-hosting-choice'
import { SITE_OPERATIONS_STEP_FIGURE_CLASS } from '@/constants/site-operations'
import {
  SITE_SENDING_WAY_IDS,
  siteSendingNoteOf,
  siteSendingToneOf,
} from '@/constants/site-sending'
import { dashboardDay } from '@/lib/dashboard-format'
import { homepageCount } from '@/lib/homepage-pricing'
import {
  Books,
  ChartBar,
  ChatsCircle,
  Cube,
  EnvelopeSimple,
  Flag,
  ListNumbers,
  Signpost,
} from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_ENGINE_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { PixelTally } from '@repo/ui/components/pixel-tally'
import { ProductMark } from '@repo/ui/components/product-mark'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { cn } from '@repo/ui/lib/utils'
import { Suspense } from 'react'

export function SiteEngine() {
  return (
    <SitePage tone={siteSendingToneOf(SITE_SENDING_WAY_IDS.ENGINE)}>
      <SiteHero
        lead={m['site.engine.heroLead']()}
        rest={m['site.engine.heroRest']({ platform: APP_NAME })}
        note={siteSendingNoteOf(SITE_SENDING_WAY_IDS.ENGINE)}
        docs={SITE_ENGINE_DOCS}
        ownServer
        tag={{
          icon: ProductMark,
          label: PRODUCT_ENGINE_NAME,
          plain: true,
          to: APP_PATHS.SENDING_ENGINE,
        }}
        aside={<SiteEngineTalk />}
      />
      <HomepageSection>
        <HomepageFacts facts={SITE_ENGINE_FACTS} />
      </HomepageSection>
      <SiteWayFront id={SITE_SENDING_WAY_IDS.ENGINE} />
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ChatsCircle}
          label={m['site.engine.answersLabel']()}
          lead={m['site.engine.answersLead']()}
          rest={m['site.engine.answersRest']()}
        />
        <SiteFigure>
          <div className={SITE_TABLE_CLASS}>
            <DocsBlocks blocks={SITE_ENGINE_ANSWERS} />
          </div>
        </SiteFigure>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ChartBar}
          label={m['site.engine.fitsLabel']()}
          lead={m['site.engine.fitsLead']()}
          rest={m['site.engine.fitsRest']({ date: dashboardDay(SITE_HOSTING_CHOICE_CHECKED) })}
        >
          <MoreLink to={APP_PATHS.HOSTING_CHOICE} className="mt-8">
            {m['site.engine.fitsLink']()}
          </MoreLink>
        </SiteIntro>
        <div className={SITE_STEPS_REVERSED_CLASS}>
          <SiteFigure>
            <PixelTally
              caption={m['site.engine.fitsCaption']()}
              unit={m['site.engine.fitsUnit']({ count: homepageCount(SITE_ENGINE_SQUARE) })}
              groups={siteEngineFloors()}
              className="bg-card shadow-raised"
            />
          </SiteFigure>
          <HomepageFactList facts={SITE_ENGINE_FITS} />
        </div>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ListNumbers}
          label={m['site.engine.startLabel']()}
          lead={m['site.engine.startLead']()}
          rest={m['site.engine.startRest']()}
        />
        <SiteSteps
          steps={SITE_ENGINE_STEPS}
          label={m['site.engine.startSteps']()}
          tallest={SITE_ENGINE_STEP_IDS.NAME}
          figures={{
            [SITE_ENGINE_STEP_IDS.PORT]: (
              <div className={cn(SITE_OPERATIONS_STEP_FIGURE_CLASS, 'gap-4')}>
                <SiteSnippet
                  code={DOCS_HOSTING_ENGINE_PORT}
                  language={CODE_LANGUAGES.BASH}
                  caption={m['site.engine.portCaption']()}
                  copyLabel={m['app.codeFigure.copyCommand']()}
                />
                <SiteTextCard
                  icon={EnvelopeSimple}
                  title={m['site.engine.portAskCaption']()}
                  text={m['site.engine.portAsk']({
                    address: SITE_ENGINE_ADDRESS,
                    name: SITE_ENGINE_FROM,
                  })}
                  copy={m['site.engine.portAskCopy']()}
                />
              </div>
            ),
            [SITE_ENGINE_STEP_IDS.NAME]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_CLASS}>
                <div className={SITE_TABLE_CLASS}>
                  <DocsBlocks blocks={SITE_ENGINE_NAME_RECORDS} />
                </div>
              </div>
            ),
            [SITE_ENGINE_STEP_IDS.CHOOSE]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_CLASS}>
                <Suspense fallback={<DocsSceneWindow scene={DOCS_SCENES.SETUP_SENDING} />}>
                  <DocsWalkthroughPicture
                    scene={DOCS_SCENES.SETUP_SENDING}
                    mark={DOCS_SCENE_MARKS.SERVER_SENDING}
                    step={SITE_ENGINE_CHOOSE_STEP}
                  />
                </Suspense>
              </div>
            ),
            [SITE_ENGINE_STEP_IDS.DOMAIN]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_CLASS}>
                <SiteEngineRecords />
              </div>
            ),
          }}
        />
      </HomepageSection>
      <SiteBand
        icon={Cube}
        label={m['site.engine.insideLabel']()}
        lead={m['site.engine.insideLead']()}
        rest={m['site.engine.insideRest']()}
        facts={SITE_ENGINE_INSIDE}
      >
        <div className="text-foreground grid min-w-0 gap-4">
          <SiteSnippet
            code={SITE_ENGINE_SETTINGS}
            language={CODE_LANGUAGES.BASH}
            caption={m['site.engine.insideCaption']()}
            copyLabel={m['site.engine.insideCopy']()}
            className="shadow-overlay"
          />
          <SiteSnippet
            code={DOCS_HOSTING_ENGINE_RELAY}
            language={CODE_LANGUAGES.BASH}
            caption={m['site.engine.insideRelayCaption']()}
            copyLabel={m['site.engine.insideCopy']()}
            className="shadow-overlay"
          />
        </div>
      </SiteBand>
      <HomepageSection className="bg-border grid gap-px lg:grid-cols-2">
        <SiteIntro
          icon={Flag}
          label={m['site.engine.standsLabel']()}
          lead={m['site.engine.standsLead']()}
          rest={m['site.engine.standsRest']()}
        >
          <MoreLink to={DOCS_HOSTING_ENGINE_SOURCE} external className="mt-8">
            {m['site.engine.standsLink']()}
          </MoreLink>
        </SiteIntro>
        <HomepageFactList facts={SITE_ENGINE_STANDS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Signpost}
          label={m['site.engine.waysLabel']()}
          lead={m['site.engine.waysLead']()}
          rest={m['site.engine.waysRest']()}
        />
        <SiteSendingWays ways={siteEngineOtherWays()} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Books}
          label={m['site.hostingChoice.sourcesLabel']()}
          lead={m['site.hostingChoice.sourcesLead']()}
          rest={m['site.hostingChoice.sourcesRest']({
            date: dashboardDay(SITE_HOSTING_CHOICE_CHECKED),
          })}
        />
        <div className={SITE_HOSTING_CHOICE_TABLE_CLASS}>
          <SiteHostingChoiceSources sources={SITE_ENGINE_SOURCES} />
        </div>
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.platform.questionsLead']()}
        rest={m['site.engine.questionsRest']()}
        items={siteEngineQuestions()}
      />
    </SitePage>
  )
}
