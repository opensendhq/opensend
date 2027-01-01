import { HomepageFacts } from '@/components/homepage/homepage-facts'
import { HomepageQuestions } from '@/components/homepage/homepage-questions'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteEndStrip } from '@/components/site/site-end-strip'
import { SiteHero } from '@/components/site/site-hero'
import { SiteIntro } from '@/components/site/site-intro'
import { SitePage } from '@/components/site/site-page'
import { SiteSnippet } from '@/components/site/site-snippet'
import { TemplateGrid } from '@/components/templates/template-grid'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { docsPagePath } from '@/constants/docs-nav'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import {
  SITE_REACT_EMAIL_BLOCKS,
  SITE_REACT_EMAIL_KEEP,
  SITE_REACT_EMAIL_MARK,
  SITE_REACT_EMAIL_QUESTIONS,
  SITE_REACT_EMAIL_SEND,
} from '@/constants/site-react-email'
import { SITE_TOOL_IDS, siteToolPath } from '@/constants/site-tools'
import { TEMPLATE_FEATURED_COUNT } from '@/constants/templates'
import { siteTemplateLooks, siteTemplates, templatesFeatured } from '@/lib/templates'
import { ArrowRight, Layout, Stack } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { MoreLink } from '@repo/ui/components/more-link'
import { Reveal } from '@repo/ui/components/reveal'
import { COMPANY_ICONS } from '@repo/ui/constants/company-icons'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function SiteReactEmail() {
  const count = siteTemplates().length

  return (
    <SitePage tone={FEATURE_TONES.AMBER}>
      <SiteHero
        lead={m['site.reactEmail.heroLead']()}
        rest={m['site.reactEmail.heroRest']()}
        docs={docsPagePath('templates')}
        tag={{ brand: SITE_REACT_EMAIL_MARK, label: m['homepage.pages.reactEmailTitle']() }}
        aside={
          <SiteSnippet
            code={SITE_REACT_EMAIL_SEND}
            language={CODE_LANGUAGES.TS}
            caption={m['site.reactEmail.sendCaption']()}
            copyLabel={m['site.reactEmail.copy']()}
          />
        }
      />
      <HomepageSection className="bg-border grid gap-px lg:grid-cols-2">
        <SiteIntro
          icon={COMPANY_ICONS.REACT}
          label={m['site.reactEmail.sendLabel']()}
          lead={m['site.reactEmail.sendLead']()}
          rest={m['site.reactEmail.sendRest']()}
          className="bg-background"
        />
        <SiteIntro
          icon={Layout}
          label={m['site.reactEmail.keepLabel']()}
          lead={m['site.reactEmail.keepLead']()}
          rest={m['site.reactEmail.keepRest']()}
          className="bg-background"
        >
          <Reveal className="mt-8">
            <SiteSnippet
              code={SITE_REACT_EMAIL_KEEP}
              language={CODE_LANGUAGES.TS}
              caption={m['site.reactEmail.keepCaption']()}
              copyLabel={m['site.reactEmail.copy']()}
            />
          </Reveal>
        </SiteIntro>
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Stack}
          label={m['site.reactEmail.blocksLabel']()}
          lead={m['site.reactEmail.blocksLead']()}
          rest={m['site.reactEmail.blocksRest']()}
          className="bg-background"
        >
          <Reveal className="mt-8 max-w-[46rem]">
            <SiteSnippet
              code={DOCS_INDEX.snippets.templateDesign}
              language={CODE_LANGUAGES.TS}
              caption={m['site.reactEmail.blocksCaption']()}
              copyLabel={m['site.reactEmail.copy']()}
            />
          </Reveal>
        </SiteIntro>
        <HomepageFacts facts={SITE_REACT_EMAIL_BLOCKS} />
      </HomepageSection>
      <HomepageSection className="bg-border grid gap-px">
        <SiteIntro
          icon={Layout}
          label={m['site.reactEmail.startLabel']()}
          lead={m['site.reactEmail.startLead']()}
          rest={m['site.reactEmail.startRest']({ count, looks: siteTemplateLooks().length })}
          className="bg-background"
        />
        <div className={cn(HOMEPAGE_INSET_CLASS, 'bg-background py-12 lg:py-16')}>
          <TemplateGrid templates={templatesFeatured(TEMPLATE_FEATURED_COUNT)} />
          <Reveal className="mt-10">
            <Button asChild size="lg" variant="outline">
              <Link to={APP_PATHS.TEMPLATES} className="group no-underline">
                {m['templates.viewAll']({ count })}
                <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
              </Link>
            </Button>
          </Reveal>
        </div>
      </HomepageSection>
      <HomepageQuestions
        lead={m['site.reactEmail.questionsLead']()}
        rest={m['site.reactEmail.questionsRest']()}
        items={SITE_REACT_EMAIL_QUESTIONS()}
      />
      <SiteEndStrip line={m['site.tools.strips.html']()}>
        <MoreLink to={siteToolPath(SITE_TOOL_IDS.HTML_EMAIL_CHECKER)}>
          {m['site.tools.htmlEmailChecker.title']()}
        </MoreLink>
      </SiteEndStrip>
    </SitePage>
  )
}
