import { BLOG_HIDDEN } from '@/constants/blog'
import { SITE_META_COLLECTION_KIND } from '@/constants/site-meta'
import { TEMPLATE_LANGUAGE, TEMPLATE_LIST_ID, TEMPLATE_WORK_ID } from '@/constants/templates'
import {
  TEMPLATE_CODE_LICENSE_URL,
  TEMPLATE_CODE_PARTS,
  TEMPLATE_CODE_SAMPLE,
} from '@/constants/templates-code'
import { siteAbsolute, siteNamed } from '@/lib/site-data'
import { siteDescriptionWithin } from '@/lib/site-description'
import { withShareMeta } from '@/lib/site-meta'
import {
  siteTemplateLooks,
  siteTemplates,
  siteTemplatesIn,
  templateCardPath,
  templateCategoryLabel,
  templateCategoryPath,
  templateCategoryTitle,
  templateNamesIn,
  templatePath,
} from '@/lib/templates'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_NAME, productTitle } from '@repo/api/constants/product-config'
import type { DashboardSiteTemplate } from '@repo/api/types/interfaces/dashboard-site-templates'
import { m } from '@repo/messages/paraglide/messages'
import type { MetaDescriptor } from 'react-router'

const listed = (path: string, templates: DashboardSiteTemplate[]): Record<string, unknown> => ({
  '@type': 'ItemList',
  '@id': siteNamed(path, TEMPLATE_LIST_ID),
  numberOfItems: templates.length,
  itemListElement: templates.map((template, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: m['templates.templateTitle']({ name: template.name }),
    url: siteAbsolute(templatePath(template)),
  })),
})

export const templatesMissingMeta = (): MetaDescriptor[] => [{ title: PRODUCT_NAME }, BLOG_HIDDEN]

export const templatesIndexMeta = (): MetaDescriptor[] => {
  const templates = siteTemplates()

  return withShareMeta(
    APP_PATHS.TEMPLATES,
    [
      { title: productTitle(m['templates.searchTitle']()) },
      {
        name: 'description',
        content: m['templates.metaLine']({
          count: templates.length,
          looks: siteTemplateLooks().length,
        }),
      },
    ],
    {
      kind: SITE_META_COLLECTION_KIND,
      entity: TEMPLATE_LIST_ID,
      data: [listed(APP_PATHS.TEMPLATES, templates)],
    },
  )
}

export const templatesCategoryMeta = (category: string | null): MetaDescriptor[] => {
  if (!category) return templatesMissingMeta()
  const templates = siteTemplatesIn(category)
  const path = templateCategoryPath(category)

  return withShareMeta(
    path,
    [
      { title: productTitle(templateCategoryTitle(category)) },
      {
        name: 'description',
        content: siteDescriptionWithin(
          m['templates.categoryLine']({
            count: templates.length,
            names: templateNamesIn(category),
          }),
        ),
      },
    ],
    {
      kind: SITE_META_COLLECTION_KIND,
      entity: TEMPLATE_LIST_ID,
      trail: [
        { name: m['templates.label'](), path: APP_PATHS.TEMPLATES },
        { name: templateCategoryLabel(category), path },
      ],
      data: [listed(path, templates)],
    },
  )
}

export const templateMeta = (template: DashboardSiteTemplate | null): MetaDescriptor[] => {
  if (!template) return templatesMissingMeta()
  const title = m['templates.templateTitle']({ name: template.name })
  const description = siteDescriptionWithin(
    m['templates.templateLine']({ description: template.description }),
  )
  const path = templatePath(template)
  const label = templateCategoryLabel(template.category)

  return withShareMeta(
    path,
    [{ title: productTitle(title) }, { name: 'description', content: description }],
    {
      picture: templateCardPath(template),
      entity: TEMPLATE_WORK_ID,
      trail: [
        { name: m['templates.label'](), path: APP_PATHS.TEMPLATES },
        { name: label, path: templateCategoryPath(template.category) },
        { name: title, path },
      ],
      data: [
        {
          '@type': 'CreativeWork',
          '@id': siteNamed(path, TEMPLATE_WORK_ID),
          name: title,
          description,
          url: siteAbsolute(path),
          image: siteAbsolute(templateCardPath(template)),
          genre: label,
          inLanguage: TEMPLATE_LANGUAGE,
          isAccessibleForFree: true,
          license: TEMPLATE_CODE_LICENSE_URL,
          publisher: { '@id': siteNamed(APP_PATHS.HOME, 'organization') },
          hasPart: TEMPLATE_CODE_PARTS.map(({ name, language }) => ({
            '@type': 'SoftwareSourceCode',
            name: name(title),
            programmingLanguage: language,
            codeSampleType: TEMPLATE_CODE_SAMPLE,
            license: TEMPLATE_CODE_LICENSE_URL,
            isAccessibleForFree: true,
          })),
        },
      ],
    },
  )
}
