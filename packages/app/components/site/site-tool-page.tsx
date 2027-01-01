import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteIntro } from '@/components/site/site-intro'
import { SiteLinkCells } from '@/components/site/site-link-cells'
import { SitePage } from '@/components/site/site-page'
import { SiteStepCells } from '@/components/site/site-step-cells'
import { ANALYTICS_MASKED } from '@/constants/analytics'
import { HOMEPAGE_INSET_CLASS, HOMEPAGE_LEDE_CLASS } from '@/constants/homepage'
import { SITE_MARKDOWN_SKIP } from '@/constants/scripts'
import { SITE_DISPLAY_CLASS } from '@/constants/site'
import {
  SITE_TOOL_HEAD_CLASS,
  SITE_TOOL_PROMISES,
  SITE_TOOL_PROMISES_CLASS,
} from '@/constants/site-tools'
import { siteToolOf, siteToolsBeside } from '@/lib/site-tools'
import type { SiteToolPageProps } from '@/types/interfaces/site-tools'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs'
import { cn } from '@repo/ui/lib/utils'

export function SiteToolPage({ copy, reference, children }: SiteToolPageProps) {
  const tool = siteToolOf(copy.id)

  return (
    <SitePage tone={tool.tone} related={false}>
      <HomepageSection>
        <div className={cn(HOMEPAGE_INSET_CLASS, SITE_TOOL_HEAD_CLASS)}>
          <Breadcrumbs
            ancestors
            aria-label={m['site.tools.crumbs']()}
            items={[{ id: 'tools', label: m['site.tools.hub.title'](), href: APP_PATHS.TOOLS }]}
          />
          <h1 className={cn(SITE_DISPLAY_CLASS, 'mt-5 max-w-[24ch] text-balance')}>{copy.lead()}</h1>
          <p className={cn(HOMEPAGE_LEDE_CLASS, 'mt-4 max-w-[64ch] text-pretty')}>{copy.rest()}</p>
          <ul className={SITE_TOOL_PROMISES_CLASS}>
            {SITE_TOOL_PROMISES.map(({ id, icon: Mark, title }) => (
              <li key={id} className="flex items-center gap-2">
                <Mark className="size-4 shrink-0" />
                {title()}
              </li>
            ))}
          </ul>
        </div>
      </HomepageSection>
      <HomepageSection>
        <div data-private {...ANALYTICS_MASKED} {...SITE_MARKDOWN_SKIP}>
          {children}
        </div>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={tool.icon}
          label={m['site.tools.howLabel']()}
          lead={copy.stepsLead()}
          rest={copy.stepsRest()}
        />
        <SiteStepCells steps={copy.steps} />
      </HomepageSection>
      {reference}
      <HomepageQuestions
        lead={m['site.tools.questionsLead']()}
        rest={m['site.tools.questionsRest']()}
        items={copy.questions()}
      />
      <SiteLinkCells heading={m['site.tools.readOn']()} cells={copy.more()} />
      <SiteLinkCells heading={m['site.tools.more']()} cells={siteToolsBeside(copy.id)} />
    </SitePage>
  )
}
