import { HomepageFrame } from '@/components/homepage/homepage-frame'
import { HomepageHeading } from '@/components/homepage/homepage-heading'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SitePage } from '@/components/site/site-page'
import { SiteSnippet } from '@/components/site/site-snippet'
import { TemplateBlocks } from '@/components/templates/template-blocks'
import { TemplateCode } from '@/components/templates/template-code'
import { TemplateGrid } from '@/components/templates/template-grid'
import { TemplateNotes } from '@/components/templates/template-notes'
import { TemplatePreview } from '@/components/templates/template-preview'
import { TemplateReactBand } from '@/components/templates/template-react-band'
import { TemplateVariables } from '@/components/templates/template-variables'
import { docsPagePath } from '@/constants/docs-nav'
import {
  HOMEPAGE_INSET_CLASS,
  HOMEPAGE_LEDE_CLASS,
  HOMEPAGE_SIGN_IN_PATH,
} from '@/constants/homepage'
import { SITE_DISPLAY_CLASS } from '@/constants/site'
import { TEMPLATE_RELATED_COUNT } from '@/constants/templates'
import { TEMPLATE_CODE_ID } from '@/constants/templates-code'
import { useTemplateView } from '@/hooks/use-template-view'
import {
  siteTemplateLooks,
  templateCategoryLabel,
  templateCategoryPath,
  templateCategoryTitle,
  templateLookLabel,
  templateSnippet,
  templatesRelatedTo,
} from '@/lib/templates'
import type { TemplateDetailProps } from '@/types/interfaces/templates'
import { ArrowDown, ArrowRight, Layout } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs'
import { Button } from '@repo/ui/components/button'
import { MoreLink } from '@repo/ui/components/more-link'
import { PropertyList } from '@repo/ui/components/property-list'
import { Reveal } from '@repo/ui/components/reveal'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'
import { Suspense } from 'react'
import { Link } from 'react-router'

export function TemplateDetail({ template }: TemplateDetailProps) {
  const view = useTemplateView(template)
  const category = templateCategoryLabel(template.category)
  const related = templatesRelatedTo(template, TEMPLATE_RELATED_COUNT)

  return (
    <HomepageFrame>
      <SitePage tone={FEATURE_TONES.AMBER} related={false}>
        <HomepageSection>
          <div className={cn(HOMEPAGE_INSET_CLASS, 'py-10 lg:py-16')}>
            <Reveal when="load">
              <Breadcrumbs
                ancestors
                aria-label={m['templates.crumbs']()}
                items={[
                  { id: 'templates', label: m['templates.label'](), href: APP_PATHS.TEMPLATES },
                  {
                    id: 'category',
                    label: category,
                    href: templateCategoryPath(template.category),
                  },
                ]}
              />
            </Reveal>
            <Reveal when="load" delay={0.04} className="mt-8">
              <ToneTag icon={Layout}>{category}</ToneTag>
            </Reveal>
            <Reveal
              when="load"
              as="h1"
              delay={0.08}
              className={cn(SITE_DISPLAY_CLASS, 'mt-6 max-w-[20ch] text-balance')}
            >
              {m['templates.templateTitle']({ name: template.name })}
            </Reveal>
            <Reveal
              when="load"
              as="p"
              delay={0.14}
              className={cn(HOMEPAGE_LEDE_CLASS, 'mt-5 max-w-[56ch] text-pretty')}
            >
              {m['templates.lede']({ description: template.description })}
            </Reveal>
            <Reveal when="load" delay={0.2} className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <a href={`#${TEMPLATE_CODE_ID}`} className="group no-underline">
                  {m['templates.getCode']()}
                  <ArrowDown className="transition-hover motion-safe:group-hover:translate-y-0.5" />
                </a>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to={HOMEPAGE_SIGN_IN_PATH} className="group no-underline">
                  {m['templates.useButton']()}
                  <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
                </Link>
              </Button>
            </Reveal>
          </div>
        </HomepageSection>
        <HomepageSection>
          <div className={cn(HOMEPAGE_INSET_CLASS, 'py-10 lg:py-14')}>
            <Reveal when="load" delay={0.26}>
              <TemplatePreview
                template={template}
                look={view.look}
                onLookChange={view.changeLook}
              />
            </Reveal>
            <Reveal className="mt-8">
              <PropertyList
                columns={2}
                items={[
                  { id: 'subject', label: m['templates.subject'](), value: template.subject },
                  { id: 'preview', label: m['templates.previewLine'](), value: template.preview },
                  { id: 'kind', label: m['templates.kind'](), value: category },
                  {
                    id: 'looks',
                    label: m['templates.looks'](),
                    value: siteTemplateLooks().map(templateLookLabel).join(', '),
                  },
                ]}
              />
            </Reveal>
          </div>
        </HomepageSection>
        <TemplateCode template={template} view={view} />
        <Suspense key={template.id} fallback={null}>
          <TemplateNotes template={template} />
        </Suspense>
        <TemplateVariables template={template} />
        <HomepageSection>
          <div
            className={cn(
              HOMEPAGE_INSET_CLASS,
              'grid items-start gap-10 py-12 lg:grid-cols-2 lg:gap-16 lg:py-16',
            )}
          >
            <div className="min-w-0">
              <HomepageHeading lead={m['templates.useLead']()} rest={m['templates.useRest']()} />
              <MoreLink to={docsPagePath('templates')} className="mt-6">
                {m['templates.useGuide']()}
              </MoreLink>
            </div>
            <Reveal>
              <SiteSnippet
                code={templateSnippet(template, view.look)}
                language={CODE_LANGUAGES.TS}
                caption={m['templates.useCaption']()}
                copyLabel={m['templates.useCopy']()}
              />
            </Reveal>
          </div>
        </HomepageSection>
        <TemplateBlocks template={template} look={view.look} />
        {related.length > 0 ? (
          <HomepageSection>
            <div className={cn(HOMEPAGE_INSET_CLASS, 'py-12 lg:py-16')}>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <HomepageHeading lead={m['templates.moreLead']()} />
                <MoreLink to={templateCategoryPath(template.category)}>
                  {templateCategoryTitle(template.category)}
                </MoreLink>
              </div>
              <TemplateGrid templates={related} className="mt-10" />
            </div>
          </HomepageSection>
        ) : null}
        <TemplateReactBand />
      </SitePage>
    </HomepageFrame>
  )
}
