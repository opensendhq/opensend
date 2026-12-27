import { HomepageFactCards } from '@/components/homepage/homepage-fact-cards'
import { HomepageHeading } from '@/components/homepage/homepage-heading'
import { HomepageMcpRun } from '@/components/homepage/homepage-mcp-run'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { DESIGN_SYSTEM_API_LANGUAGES, DESIGN_SYSTEM_API_SETUPS } from '@/constants/design-system-api'
import {
  HOMEPAGE_BAND_TAG_CLASS,
  HOMEPAGE_FIGURE_TITLE_CLASS,
  HOMEPAGE_INSET_CLASS,
  HOMEPAGE_SECTION_IDS,
  HOMEPAGE_SECTION_MARKS,
} from '@/constants/homepage'
import {
  HOMEPAGE_AGENT_ADDRESS,
  HOMEPAGE_AGENT_CLIENTS,
  HOMEPAGE_BAND_FIELD_CLASS,
  HOMEPAGE_BAND_LINK_CLASS,
  HOMEPAGE_MCP_FACTS,
} from '@/constants/homepage-agents'
import { HomepageInvertedContext } from '@/lib/homepage-inverted-context'
import { ArrowRight } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CodeFileCaption } from '@repo/ui/components/code-file-caption'
import { CopyButton } from '@repo/ui/components/copy-button'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { FigureStage } from '@repo/ui/components/figure-stage'
import { ToneBand } from '@repo/ui/components/tone-band'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { BRANDS } from '@repo/ui/constants/brands'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function HomepageAgents() {
  const server = DESIGN_SYSTEM_API_SETUPS()[DESIGN_SYSTEM_API_LANGUAGES.AGENTS]
  const mark = HOMEPAGE_SECTION_MARKS[HOMEPAGE_SECTION_IDS.AGENTS]

  return (
    <HomepageSection
      id={HOMEPAGE_SECTION_IDS.AGENTS}
      tone={mark.tone}
      className="bg-border grid gap-px"
    >
      <ToneBand>
        <HomepageInvertedContext value>
          <div className={HOMEPAGE_BAND_TAG_CLASS}>
            <ToneTag icon={mark.icon} tilted>
              {mark.name()}
            </ToneTag>
          </div>
          <div
            className={cn(
              HOMEPAGE_INSET_CLASS,
              'grid items-center gap-10 py-16 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16 lg:py-20',
            )}
          >
            <div className="min-w-0">
              <HomepageHeading
                lead={m['homepage.agents.lead']()}
                rest={m['homepage.agents.rest']()}
              />
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild size="lg" variant="outline" className="text-foreground">
                  <Link to={APP_PATHS.AGENTS} className="group no-underline">
                    {m['homepage.agents.connect']()}
                    <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
                  </Link>
                </Button>
                <div className={HOMEPAGE_BAND_FIELD_CLASS}>
                  <code
                    aria-label={m['homepage.agents.address']()}
                    className="min-w-0 select-all truncate font-mono text-[13px]"
                  >
                    {HOMEPAGE_AGENT_ADDRESS}
                  </code>
                  <CopyButton
                    value={HOMEPAGE_AGENT_ADDRESS}
                    label={m['homepage.agents.copyAddress']()}
                    reveal={false}
                  />
                </div>
              </div>
              <p className={cn(STRIP_LABEL_CLASS, 'mt-10 opacity-75')}>
                {m['homepage.agents.clients']()}
              </p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {HOMEPAGE_AGENT_CLIENTS.map(({ id, to, mark, icon: Icon, title }) =>
                  to ? (
                    <li key={id}>
                      <Link to={to} className={HOMEPAGE_BAND_LINK_CLASS}>
                        {mark && BRANDS[mark] ? (
                          <LanguageMark language={mark} mono className="size-3.5" />
                        ) : Icon ? (
                          <Icon aria-hidden className="size-3.5" />
                        ) : null}
                        {title()}
                      </Link>
                    </li>
                  ) : null,
                )}
              </ul>
            </div>
            <div className="grid min-w-0 gap-3">
              <p className="text-[15px] font-medium leading-6 tracking-[-0.01em]">
                {m['homepage.agents.serverLead']()}{' '}
                <span className="opacity-75">{m['homepage.agents.serverRest']()}</span>
              </p>
              <CodeFigure
                code={server.code}
                language={server.highlight}
                caption={<CodeFileCaption name={server.caption} />}
                className="text-foreground shadow-overlay"
                actions={
                  <CopyButton
                    value={server.code}
                    label={m['homepage.showcase.copy']()}
                    reveal={false}
                  />
                }
              />
            </div>
          </div>
        </HomepageInvertedContext>
      </ToneBand>
      <FigureStage>
        <div className="grid min-w-0 gap-5 p-4 pt-14 sm:p-10 sm:pt-14">
          <h3 className={HOMEPAGE_FIGURE_TITLE_CLASS}>
            <span className="text-foreground">{m['homepage.agents.flowLead']()}</span>{' '}
            {m['homepage.agents.flowRest']()}
          </h3>
          <HomepageMcpRun />
        </div>
      </FigureStage>
      <HomepageFactCards facts={HOMEPAGE_MCP_FACTS} />
    </HomepageSection>
  )
}
