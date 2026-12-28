import { HomepageFactList } from '@/components/homepage/homepage-fact-list'
import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteInboxesDraft } from '@/components/site/pages/site-inboxes-draft'
import { SiteInboxesLive } from '@/components/site/pages/site-inboxes-live'
import { SiteInboxesThread } from '@/components/site/pages/site-inboxes-thread'
import { SiteBand } from '@/components/site/site-band'
import { SiteFigure } from '@/components/site/site-figure'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SiteMethods } from '@/components/site/site-methods'
import { SitePage } from '@/components/site/site-page'
import { SiteSamples } from '@/components/site/site-samples'
import { SiteSnippet } from '@/components/site/site-snippet'
import { SiteSteps } from '@/components/site/site-steps'
import { docsPagePath } from '@/constants/docs-nav'
import {
  DOCS_SAMPLE_THREADS_LIST,
  DOCS_SAMPLE_THREADS_REPLY,
  DOCS_SAMPLE_THREADS_UPDATE,
} from '@/constants/docs-samples/threads.generated'
import { SITE_STEPS_CLASS } from '@/constants/site'
import {
  SITE_INBOXES_AGENT_FACTS,
  SITE_INBOXES_LIMITS,
  SITE_INBOXES_PAYLOAD,
  SITE_INBOXES_QUESTIONS,
  SITE_INBOXES_RESOURCES,
  SITE_INBOXES_STEP_IDS,
  SITE_INBOXES_STEPS,
  SITE_INBOXES_THREAD_FACTS,
} from '@/constants/site-inboxes'
import { SITE_INBOXES_HERO_ROWS } from '@/constants/site-inboxes-mail'
import { ChatsCircle, CodeSimple, Robot } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export function SiteInboxes() {
  return (
    <SitePage tone={FEATURE_TONES.BLUE}>
      <SiteHero
        lead={m['site.inboxes.heroLead']()}
        rest={m['site.inboxes.heroRest']()}
        docs={docsPagePath('inboxes')}
      >
        <SiteInboxesLive
          rows={SITE_INBOXES_HERO_ROWS}
          className="shadow-overlay rounded-b-none border-b-0"
        />
      </SiteHero>
      <HomepageSection>
        <HomepageFacts facts={SITE_INBOXES_LIMITS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={ChatsCircle}
          label={m['site.inboxes.threadLabel']()}
          lead={m['site.inboxes.threadLead']()}
          rest={m['site.inboxes.threadRest']()}
        />
        <div className={SITE_STEPS_CLASS}>
          <HomepageFactList facts={SITE_INBOXES_THREAD_FACTS} />
          <SiteFigure
            lead={m['site.inboxes.threadFigureLead']()}
            rest={m['site.inboxes.threadFigureRest']()}
          >
            <SiteInboxesThread />
          </SiteFigure>
        </div>
      </HomepageSection>
      <SiteBand
        icon={Robot}
        label={m['site.inboxes.agentLabel']()}
        lead={m['site.inboxes.agentLead']()}
        rest={m['site.inboxes.agentRest']()}
        tone={FEATURE_TONES.VIOLET}
        facts={SITE_INBOXES_AGENT_FACTS}
      >
        <SiteInboxesDraft />
      </SiteBand>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={CodeSimple}
          label={m['site.inboxes.codeLabel']()}
          lead={m['site.inboxes.codeLead']()}
          rest={m['site.inboxes.codeRest']()}
        />
        <SiteSteps
          reversed
          steps={SITE_INBOXES_STEPS}
          label={m['site.inboxes.codeSteps']()}
          figures={{
            [SITE_INBOXES_STEP_IDS.LIST]: <SiteSamples sample={DOCS_SAMPLE_THREADS_LIST} />,
            [SITE_INBOXES_STEP_IDS.TAKE]: <SiteSamples sample={DOCS_SAMPLE_THREADS_UPDATE} />,
            [SITE_INBOXES_STEP_IDS.ANSWER]: <SiteSamples sample={DOCS_SAMPLE_THREADS_REPLY} />,
            [SITE_INBOXES_STEP_IDS.TOLD]: (
              <SiteSnippet
                code={SITE_INBOXES_PAYLOAD}
                language={CODE_LANGUAGES.JSON}
                caption={m['site.inboxes.captionEvent']()}
                copyLabel={m['site.inboxes.copy']()}
              />
            ),
          }}
        />
      </HomepageSection>
      <SiteMethods resources={SITE_INBOXES_RESOURCES} />
      <HomepageQuestions
        lead={m['site.inboxes.questionsLead']()}
        rest={m['site.inboxes.questionsRest']()}
        items={SITE_INBOXES_QUESTIONS()}
      />
    </SitePage>
  )
}
