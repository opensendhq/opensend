import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteInboundEmail } from '@/components/site/pages/site-inbound-email'
import { SiteInboundLive } from '@/components/site/pages/site-inbound-live'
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
import { docsPagePath } from '@/constants/docs-nav'
import { SITE_STEPS_CLASS } from '@/constants/site'
import {
  SITE_INBOUND_CODE_FACTS,
  SITE_INBOUND_KEPT,
  SITE_INBOUND_LIMITS,
  SITE_INBOUND_PAYLOAD,
  SITE_INBOUND_QUESTIONS,
  SITE_INBOUND_STEP_IDS,
  SITE_INBOUND_STEPS,
} from '@/constants/site-inbound'
import { DOCS_SAMPLE_DOMAINS_CREATE } from '@/constants/docs-samples/domains.generated'
import {
  DOCS_SAMPLE_INBOUND_GET,
  DOCS_SAMPLE_INBOUND_LIST,
} from '@/constants/docs-samples/inbound.generated'
import { SITE_TOOL_IDS, siteToolPath } from '@/constants/site-tools'
import { EnvelopeSimpleOpen, Robot, TrayArrowDown } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteInbound() {
  return (
    <SitePage tone={FEATURE_TONES.BLUE}>
      <SiteHero
        lead={m['site.inbound.heroLead']()}
        rest={m['site.inbound.heroRest']()}
        docs={docsPagePath('receiving')}
      >
        <SiteInboundLive />
      </SiteHero>
      <HomepageSection>
        <HomepageFacts facts={SITE_INBOUND_LIMITS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={TrayArrowDown}
          label={m['site.inbound.flowLabel']()}
          lead={m['site.inbound.flowLead']()}
          rest={m['site.inbound.flowRest']()}
        />
        <SiteSteps
          reversed
          steps={SITE_INBOUND_STEPS}
          label={m['site.inbound.flowSteps']()}
          figures={{
            [SITE_INBOUND_STEP_IDS.DOMAIN]: <SiteSamples sample={DOCS_SAMPLE_DOMAINS_CREATE} />,
            [SITE_INBOUND_STEP_IDS.EVENT]: (
              <SiteSnippet
                code={SITE_INBOUND_PAYLOAD}
                language={CODE_LANGUAGES.JSON}
                caption={m['site.inbound.captionEvent']()}
                copyLabel={m['site.inbound.copy']()}
              />
            ),
            [SITE_INBOUND_STEP_IDS.READ]: <SiteSamples sample={DOCS_SAMPLE_INBOUND_GET} />,
          }}
        />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={EnvelopeSimpleOpen}
          label={m['site.inbound.keptLabel']()}
          lead={m['site.inbound.keptLead']()}
          rest={m['site.inbound.keptRest']()}
        />
        <div className={SITE_STEPS_CLASS}>
          <HomepageFactList facts={SITE_INBOUND_KEPT} />
          <SiteFigure
            lead={m['site.inbound.keptFigureLead']()}
            rest={m['site.inbound.keptFigureRest']()}
          >
            <SiteInboundEmail />
          </SiteFigure>
        </div>
      </HomepageSection>
      <SiteBand
        icon={Robot}
        label={m['site.inbound.codeLabel']()}
        lead={m['site.inbound.codeLead']()}
        rest={m['site.inbound.codeRest']()}
        tone={FEATURE_TONES.VIOLET}
        facts={SITE_INBOUND_CODE_FACTS}
      >
        <SiteSamples sample={DOCS_SAMPLE_INBOUND_LIST} className="text-foreground" />
      </SiteBand>
      <SiteMethods resources={['inbound']} />
      <HomepageQuestions
        lead={m['site.inbound.questionsLead']()}
        rest={m['site.inbound.questionsRest']()}
        items={SITE_INBOUND_QUESTIONS()}
      />
      <SiteEndStrip line={m['site.tools.strips.eml']()}>
        <MoreLink to={siteToolPath(SITE_TOOL_IDS.EML_VIEWER)}>
          {m['site.tools.emlViewer.title']()}
        </MoreLink>
      </SiteEndStrip>
    </SitePage>
  )
}
