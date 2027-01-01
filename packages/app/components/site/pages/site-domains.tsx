import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteDomainsHistory } from '@/components/site/pages/site-domains-history'
import { SiteDomainsList } from '@/components/site/pages/site-domains-list'
import { SiteDomainsRecords } from '@/components/site/pages/site-domains-records'
import { SiteDomainsTracking } from '@/components/site/pages/site-domains-tracking'
import { SiteDomainsVerify } from '@/components/site/pages/site-domains-verify'
import { SiteOperationsPart } from '@/components/site/pages/site-operations-part'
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
import { DOCS_JSON, DOCS_TS } from '@/constants/docs'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { docsPagePath } from '@/constants/docs-nav'
import { SITE_STEPS_REVERSED_CLASS } from '@/constants/site'
import {
  SITE_DOMAINS_AGENT_FACTS,
  SITE_DOMAINS_FACTS,
  SITE_DOMAINS_QUESTIONS,
  SITE_DOMAINS_STATUSES,
  SITE_DOMAINS_STEP_IDS,
  SITE_DOMAINS_STEPS,
  SITE_DOMAINS_TRACKING_FACTS,
} from '@/constants/site-domains'
import {
  SITE_OPERATIONS_PAIR_CLASS,
  SITE_OPERATIONS_SAMPLES_CLASS,
  SITE_OPERATIONS_STEP_FIGURE_CLASS,
  siteOperationsBody,
} from '@/constants/site-operations'
import {
  DOCS_SAMPLE_DOMAINS_CREATE,
  DOCS_SAMPLE_DOMAINS_UPDATE,
  DOCS_SAMPLE_DOMAINS_VERIFY,
} from '@/constants/docs-samples/domains.generated'
import { SITE_TOOL_IDS, siteToolPath } from '@/constants/site-tools'
import { Globe, ListChecks, Pulse, Robot } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteDomains() {
  return (
    <SitePage tone={FEATURE_TONES.BLUE}>
      <SiteHero
        lead={m['site.domains.heroLead']()}
        rest={m['site.domains.heroRest']()}
        docs={docsPagePath('domains')}
      >
        <SiteDomainsVerify />
      </SiteHero>
      <HomepageSection>
        <HomepageFacts facts={SITE_DOMAINS_FACTS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ListChecks}
          label={m['site.domains.setupLabel']()}
          lead={m['site.domains.setupLead']()}
          rest={m['site.domains.setupRest']()}
        />
        <SiteSteps
          steps={SITE_DOMAINS_STEPS}
          label={m['site.domains.setupSteps']()}
          figures={{
            [SITE_DOMAINS_STEP_IDS.ADD]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_CLASS}>
                <SiteSamples sample={DOCS_SAMPLE_DOMAINS_CREATE} className={SITE_OPERATIONS_SAMPLES_CLASS} />
              </div>
            ),
            [SITE_DOMAINS_STEP_IDS.PUBLISH]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_CLASS}>
                <SiteDomainsRecords />
              </div>
            ),
            [SITE_DOMAINS_STEP_IDS.CHECK]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_CLASS}>
                <SiteSamples sample={DOCS_SAMPLE_DOMAINS_VERIFY} className={SITE_OPERATIONS_SAMPLES_CLASS} />
              </div>
            ),
            [SITE_DOMAINS_STEP_IDS.VERIFIED]: (
              <div className={SITE_OPERATIONS_STEP_FIGURE_CLASS}>
                <SiteSnippet
                  code={DOCS_INDEX.snippets.firstEmail}
                  language={DOCS_TS}
                  caption={m['site.domains.captionSend']()}
                  copyLabel={m['site.domains.copy']()}
                />
              </div>
            ),
          }}
        />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Pulse}
          label={m['site.domains.statusLabel']()}
          lead={m['site.domains.statusLead']()}
          rest={m['site.domains.statusRest']()}
        />
        <div className={SITE_STEPS_REVERSED_CLASS}>
          <SiteFigure
            lead={m['site.domains.listLead']()}
            rest={m['site.domains.listRest']()}
          >
            <SiteDomainsList />
          </SiteFigure>
          <HomepageFactList facts={SITE_DOMAINS_STATUSES} />
        </div>
      </HomepageSection>
      <HomepageSection tone={FEATURE_TONES.BLUE} className="bg-border grid gap-px">
        <SiteIntro
          icon={Globe}
          label={m['site.domains.trackingLabel']()}
          lead={m['site.domains.trackingLead']()}
          rest={m['site.domains.trackingRest']()}
        />
        <SiteFigure>
          <div className={SITE_OPERATIONS_PAIR_CLASS}>
            <div className="grid min-w-0 content-start gap-8">
              <SiteOperationsPart
                lead={m['site.domains.switchesLead']()}
                rest={m['site.domains.switchesRest']()}
              >
                <SiteDomainsTracking />
              </SiteOperationsPart>
              <SiteOperationsPart
                lead={m['site.domains.historyLead']()}
                rest={m['site.domains.historyRest']()}
              >
                <SiteDomainsHistory />
              </SiteOperationsPart>
            </div>
            <SiteOperationsPart
              lead={m['site.domains.updateLead']()}
              rest={m['site.domains.updateRest']()}
            >
              <SiteSamples sample={DOCS_SAMPLE_DOMAINS_UPDATE} className={SITE_OPERATIONS_SAMPLES_CLASS} />
            </SiteOperationsPart>
          </div>
        </SiteFigure>
        <HomepageFactCards facts={SITE_DOMAINS_TRACKING_FACTS} />
      </HomepageSection>
      <SiteMethods resources={['domains']} />
      <SiteBand
        tone={FEATURE_TONES.VIOLET}
        icon={Robot}
        label={m['site.domains.agentLabel']()}
        lead={m['site.domains.agentLead']()}
        rest={m['site.domains.agentRest']()}
        facts={SITE_DOMAINS_AGENT_FACTS}
      >
        <SiteSnippet
          code={siteOperationsBody(DOCS_INDEX.snippets.mcpCheck)}
          language={DOCS_JSON}
          caption={m['site.domains.agentCaption']()}
          copyLabel={m['site.domains.copy']()}
          className="text-foreground shadow-overlay"
        />
      </SiteBand>
      <HomepageQuestions
        lead={m['site.domains.questionsLead']()}
        rest={m['site.domains.questionsRest']()}
        items={SITE_DOMAINS_QUESTIONS()}
      />
      <SiteEndStrip line={m['site.tools.strips.domains']()}>
        <MoreLink to={docsPagePath('dns')}>
          {m['homepage.pages.docsDnsTitle']()}
        </MoreLink>
        <MoreLink to={siteToolPath(SITE_TOOL_IDS.DNS_RECORD_HELPER)}>
          {m['site.tools.dnsRecordHelper.title']()}
        </MoreLink>
      </SiteEndStrip>
    </SitePage>
  )
}
