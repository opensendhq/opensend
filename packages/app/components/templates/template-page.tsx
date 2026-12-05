import { HomepageFrame } from '@/components/homepage/homepage-frame'
import { HomepageHeading } from '@/components/homepage/homepage-heading'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteNotFound } from '@/components/site/site-not-found'
import { SitePage } from '@/components/site/site-page'
import { SiteSnippet } from '@/components/site/site-snippet'
import { TemplateGrid } from '@/components/templates/template-grid'
import { TemplatePreview } from '@/components/templates/template-preview'
import { TemplateReactBand } from '@/components/templates/template-react-band'
import { docsPagePath } from '@/constants/docs-nav'
import { HOMEPAGE_INSET_CLASS, HOMEPAGE_LEDE_CLASS, HOMEPAGE_SIGN_IN_PATH } from '@/constants/homepage'
import { SITE_DISPLAY_CLASS } from '@/constants/site'
import {
  TEMPLATE_KIND_CLASS,
  TEMPLATE_RELATED_COUNT,
  TEMPLATE_TEXT_CLASS,
} from '@/constants/templates'
import {
  siteTemplateLooks,
  siteTemplateOf,
  templateCategoryLabel,
  templateCategoryPath,
  templateLookLabel,
  templateSnippet,
  templatesRelatedTo,
} from '@/lib/templates'
import { ArrowRight, Layout } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs'
import { Button } from '@repo/ui/components/button'
import { MoreLink } from '@repo/ui/components/more-link'
import { PropertyList } from '@repo/ui/components/property-list'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'
import { Reveal } from '@repo/ui/components/reveal'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'
import { Link, useParams } from 'react-router'

export function TemplatePage() {
  const { template: id } = useParams()
  const template = siteTemplateOf(id)

  if (!template) return <SiteNotFound />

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
              {template.description}
            </Reveal>
            <Reveal when="load" delay={0.2} className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to={HOMEPAGE_SIGN_IN_PATH} className="group no-underline">
                  {m['templates.useButton']()}
                  <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to={docsPagePath('templates')} className="no-underline">
                  {m['templates.useGuide']()}
                </Link>
              </Button>
            </Reveal>
          </div>
        </HomepageSection>
        <HomepageSection>
          <div className={cn(HOMEPAGE_INSET_CLASS, 'py-10 lg:py-14')}>
            <Reveal when="load" delay={0.26}>
              <TemplatePreview template={template} />
            </Reveal>
            <Reveal className="mt-8">
              <PropertyList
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
        <HomepageSection>
          <div
            className={cn(
              HOMEPAGE_INSET_CLASS,
              'grid items-start gap-10 py-12 lg:grid-cols-2 lg:gap-16 lg:py-16',
            )}
          >
            <HomepageHeading lead={m['templates.useLead']()} rest={m['templates.useRest']()} />
            <Reveal>
              <SiteSnippet
                code={templateSnippet(template, template.style)}
                language={CODE_LANGUAGES.TS}
                caption={m['templates.useCaption']()}
                copyLabel={m['templates.useCopy']()}
              />
            </Reveal>
          </div>
        </HomepageSection>
        {template.variables.length > 0 ? (
          <HomepageSection>
            <div className={cn(HOMEPAGE_INSET_CLASS, 'py-12 lg:py-16')}>
              <HomepageHeading
                lead={m['templates.variablesLead']()}
                rest={m['templates.variablesRest']()}
              />
              <Reveal className="mt-8">
                <ResponsiveTable
                  label={m['templates.variablesTable']()}
                  head={[
                    m['templates.variableName'](),
                    m['templates.variableHolds'](),
                    m['templates.variableKind'](),
                    m['templates.variableDefault'](),
                  ]}
                  rows={template.variables.map((variable) => [
                    `{{${variable.name}}}`,
                    variable.label,
                    variable.kind,
                    variable.default ?? m['templates.variableNone'](),
                  ])}
                />
              </Reveal>
            </div>
          </HomepageSection>
        ) : null}
        <HomepageSection>
          <div
            className={cn(
              HOMEPAGE_INSET_CLASS,
              'grid items-start gap-10 py-12 lg:grid-cols-2 lg:gap-16 lg:py-16',
            )}
          >
            <div className="min-w-0">
              <HomepageHeading lead={m['templates.blocksLead']()} rest={m['templates.blocksRest']()} />
              <Reveal as="ul" data-cascade className="mt-6 flex flex-wrap gap-2">
                {template.kinds.map((kind) => (
                  <li key={kind} className={TEMPLATE_KIND_CLASS}>
                    {kind}
                  </li>
                ))}
              </Reveal>
              <MoreLink to={APP_PATHS.REACT_EMAIL} className="mt-6">
                {m['templates.blocksLink']()}
              </MoreLink>
            </div>
            <div className="min-w-0">
              <HomepageHeading lead={m['templates.textLead']()} rest={m['templates.textRest']()} />
              <Reveal className="mt-6">
                <pre className={TEMPLATE_TEXT_CLASS}>{template.text}</pre>
              </Reveal>
            </div>
          </div>
        </HomepageSection>
        {related.length > 0 ? (
          <HomepageSection>
            <div className={cn(HOMEPAGE_INSET_CLASS, 'py-12 lg:py-16')}>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <HomepageHeading lead={m['templates.moreLead']({ category: category.toLowerCase() })} />
                <MoreLink to={templateCategoryPath(template.category)}>
                  {m['templates.categoryTitle']({ category })}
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
