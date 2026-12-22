import { BLOG_HIDDEN } from '@/constants/blog'
import { TEMPLATE_LANGUAGE, TEMPLATE_SCHEMA_CONTEXT } from '@/constants/templates'
import { siteDescriptionWithin } from '@/lib/site-description'
import { withShareMeta } from '@/lib/site-meta'
import {
  siteTemplateLooks,
  siteTemplates,
  siteTemplatesIn,
  templateCardPath,
  templateCategoryLabel,
  templateCategoryPath,
  templatePath,
} from '@/lib/templates'
import type { TemplateStructuredData } from '@/types/interfaces/templates'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_NAME, productTitle } from '@repo/api/constants/product-config'
import type { DashboardSiteTemplate } from '@repo/api/types/interfaces/dashboard-site-templates'
import { m } from '@repo/messages/paraglide/messages'
import { SITE_URL } from '@repo/ui/constants/urls'
import type { MetaDescriptor } from 'react-router'

const absolute = (path: string): string => `${SITE_URL}${path}`

const graph = (...entries: Record<string, unknown>[]): TemplateStructuredData => ({
  '@context': TEMPLATE_SCHEMA_CONTEXT,
  '@graph': entries,
})

const crumbs = (trail: Array<[name: string, path: string]>): Record<string, unknown> => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, path], index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name,
    item: absolute(path),
  })),
})

const listed = (templates: DashboardSiteTemplate[]): Record<string, unknown> => ({
  '@type': 'ItemList',
  numberOfItems: templates.length,
  itemListElement: templates.map((template, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: m['templates.templateTitle']({ name: template.name }),
    url: absolute(templatePath(template)),
  })),
})

export const templatesMissingMeta = (): MetaDescriptor[] => [{ title: PRODUCT_NAME }, BLOG_HIDDEN]

export const templatesIndexMeta = (): MetaDescriptor[] => {
  const templates = siteTemplates()
  const description = m['templates.metaLine']({
    count: templates.length,
    looks: siteTemplateLooks().length,
  })

  return [
    ...withShareMeta(APP_PATHS.TEMPLATES, [
      { title: productTitle(m['templates.metaTitle']()) },
      { name: 'description', content: description },
    ]),
    {
      'script:ld+json': graph(
        {
          '@type': 'CollectionPage',
          name: m['templates.metaTitle'](),
          description,
          url: absolute(APP_PATHS.TEMPLATES),
          inLanguage: TEMPLATE_LANGUAGE,
          mainEntity: listed(templates),
        },
        crumbs([[m['templates.label'](), APP_PATHS.TEMPLATES]]),
      ),
    },
  ]
}

export const templatesCategoryMeta = (category: string | null): MetaDescriptor[] => {
  if (!category) return templatesMissingMeta()
  const templates = siteTemplatesIn(category)
  const label = templateCategoryLabel(category)
  const title = m['templates.categoryTitle']({ category: label })
  const description = m['templates.categoryLine']({
    count: templates.length,
    category: label.toLowerCase(),
    looks: siteTemplateLooks().length,
  })
  const path = templateCategoryPath(category)

  return [
    ...withShareMeta(path, [
      { title: productTitle(title) },
      { name: 'description', content: description },
    ]),
    {
      'script:ld+json': graph(
        {
          '@type': 'CollectionPage',
          name: title,
          description,
          url: absolute(path),
          inLanguage: TEMPLATE_LANGUAGE,
          mainEntity: listed(templates),
        },
        crumbs([
          [m['templates.label'](), APP_PATHS.TEMPLATES],
          [label, path],
        ]),
      ),
    },
  ]
}

export const templateMeta = (template: DashboardSiteTemplate | null): MetaDescriptor[] => {
  if (!template) return templatesMissingMeta()
  const title = m['templates.templateTitle']({ name: template.name })
  const description = siteDescriptionWithin(
    m['templates.templateLine']({
      description: template.description,
      looks: siteTemplateLooks().length,
    }),
  )
  const path = templatePath(template)
  const label = templateCategoryLabel(template.category)

  return [
    ...withShareMeta(
      path,
      [
        { title: productTitle(title) },
        { name: 'description', content: description },
      ],
      { picture: templateCardPath(template) },
    ),
    {
      'script:ld+json': graph(
        {
          '@type': 'CreativeWork',
          name: title,
          description,
          url: absolute(path),
          image: absolute(templateCardPath(template)),
          genre: label,
          inLanguage: TEMPLATE_LANGUAGE,
          isAccessibleForFree: true,
          publisher: { '@type': 'Organization', name: PRODUCT_NAME, url: absolute(APP_PATHS.HOME) },
        },
        crumbs([
          [m['templates.label'](), APP_PATHS.TEMPLATES],
          [label, templateCategoryPath(template.category)],
          [title, path],
        ]),
      ),
    },
  ]
}
