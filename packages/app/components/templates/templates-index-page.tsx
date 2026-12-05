import { HomepageFrame } from '@/components/homepage/homepage-frame'
import { HomepageHeading } from '@/components/homepage/homepage-heading'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteNotFound } from '@/components/site/site-not-found'
import { SitePage } from '@/components/site/site-page'
import { TemplateGrid } from '@/components/templates/template-grid'
import { TemplateKinds } from '@/components/templates/template-kinds'
import { TemplateReactBand } from '@/components/templates/template-react-band'
import { HOMEPAGE_INSET_CLASS, HOMEPAGE_LEDE_CLASS } from '@/constants/homepage'
import { SITE_DISPLAY_CLASS } from '@/constants/site'
import {
  siteTemplateCategories,
  siteTemplateCategoryOf,
  siteTemplateLooks,
  siteTemplates,
  siteTemplatesIn,
  templateCategoryLabel,
  templateCategoryPath,
} from '@/lib/templates'
import type { TemplatesIndexPageProps } from '@/types/interfaces/templates'
import { Layout } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs'
import { MoreLink } from '@repo/ui/components/more-link'
import { PixelField } from '@repo/ui/components/pixel-field'
import { Reveal } from '@repo/ui/components/reveal'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { PIXEL_PATTERNS, PIXEL_STRIP_CELL } from '@repo/ui/constants/pixel'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function TemplatesIndexPage({ category }: TemplatesIndexPageProps) {
  const shown = category === undefined ? null : siteTemplateCategoryOf(category)

  if (category !== undefined && !shown) return <SiteNotFound />

  const looks = siteTemplateLooks().length
  const kinds = shown ? [shown] : siteTemplateCategories()
  const count = shown ? siteTemplatesIn(shown).length : siteTemplates().length
  const label = shown ? templateCategoryLabel(shown) : ''

  return (
    <HomepageFrame>
      <SitePage tone={FEATURE_TONES.AMBER} related={false}>
        <HomepageSection className="relative isolate overflow-hidden">
          <div aria-hidden className="text-tone absolute inset-0 -z-10 max-md:opacity-30">
            <PixelField pattern={PIXEL_PATTERNS.HERO} cell={PIXEL_STRIP_CELL} alive />
          </div>
          <div className={cn(HOMEPAGE_INSET_CLASS, 'py-16 lg:py-24')}>
            {shown ? (
              <Reveal when="load" className="mb-8">
                <Breadcrumbs
                  ancestors
                  aria-label={m['templates.crumbs']()}
                  items={[
                    { id: 'templates', label: m['templates.label'](), href: APP_PATHS.TEMPLATES },
                  ]}
                />
              </Reveal>
            ) : null}
            <Reveal when="load" className="flex flex-wrap items-center gap-3">
              <ToneTag icon={Layout}>{m['templates.label']()}</ToneTag>
            </Reveal>
            <Reveal
              when="load"
              as="h1"
              delay={0.06}
              className={cn(SITE_DISPLAY_CLASS, 'mt-7 max-w-[18ch] text-balance')}
            >
              {shown
                ? m['templates.categoryLead']({ category: label })
                : m['templates.heroLead']({ count })}
            </Reveal>
            <Reveal
              when="load"
              as="p"
              delay={0.12}
              className={cn(HOMEPAGE_LEDE_CLASS, 'mt-6 max-w-[52ch] text-pretty')}
            >
              {shown
                ? m['templates.categoryLine']({ count, category: label.toLowerCase(), looks })
                : m['templates.heroRest']({ looks })}
            </Reveal>
            <Reveal when="load" delay={0.18} className="mt-9">
              <TemplateKinds category={shown ?? undefined} />
            </Reveal>
          </div>
        </HomepageSection>
        {kinds.map((kind) => (
          <HomepageSection key={kind}>
            <div className={cn(HOMEPAGE_INSET_CLASS, 'py-12 lg:py-16')}>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <HomepageHeading
                  lead={templateCategoryLabel(kind)}
                  rest={m['templates.count']({ count: siteTemplatesIn(kind).length })}
                />
                {shown ? null : (
                  <MoreLink to={templateCategoryPath(kind)}>
                    {m['templates.categoryTitle']({ category: templateCategoryLabel(kind) })}
                  </MoreLink>
                )}
              </div>
              <TemplateGrid templates={siteTemplatesIn(kind)} className="mt-10" />
            </div>
          </HomepageSection>
        ))}
        <TemplateReactBand />
      </SitePage>
    </HomepageFrame>
  )
}
