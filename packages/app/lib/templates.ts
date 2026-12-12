import { DASHBOARD_STARTER_CATEGORY_LABELS, DASHBOARD_STARTER_STYLE_LABELS } from '@/constants/dashboard-starters'
import { SITE_SURFACE_ORIGIN } from '@/constants/web-surfaces'
import { SITE_TEMPLATES } from '@/constants/site-templates.generated'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { PRODUCT_CLASS, PRODUCT_PACKAGE, PRODUCT_SLUG } from '@repo/api/constants/product-config'
import type { DashboardSiteTemplate } from '@repo/api/types/interfaces/dashboard-site-templates'

export const siteTemplates = (): DashboardSiteTemplate[] => SITE_TEMPLATES.items

export const siteTemplateLooks = (): string[] => SITE_TEMPLATES.looks

export const siteTemplateCategories = (): string[] => SITE_TEMPLATES.categories

export const siteTemplateOf = (id: string | undefined): DashboardSiteTemplate | null =>
  SITE_TEMPLATES.items.find((template) => template.id === id) ?? null

export const siteTemplatesIn = (category: string): DashboardSiteTemplate[] =>
  SITE_TEMPLATES.items.filter((template) => template.category === category)

export const siteTemplateCategoryOf = (category: string | undefined): string | null =>
  SITE_TEMPLATES.categories.find((entry) => entry === category) ?? null

export const templatePath = (template: DashboardSiteTemplate): string =>
  `${SITE_SURFACE_ORIGIN}${fillPath(APP_PATHS.TEMPLATE, { template: template.id })}`

export const templateCategoryPath = (category: string): string =>
  `${SITE_SURFACE_ORIGIN}${fillPath(APP_PATHS.TEMPLATE_CATEGORY, { category })}`

export const templatePreviewPath = (template: DashboardSiteTemplate, look: string): string =>
  `${SITE_SURFACE_ORIGIN}${fillPath(APP_PATHS.TEMPLATE_PREVIEW, { template: template.id, style: look })}`

export const templateThumbPath = (template: DashboardSiteTemplate): string =>
  `${SITE_SURFACE_ORIGIN}${fillPath(APP_PATHS.TEMPLATE_THUMB, { template: template.id })}`

export const templateCardPath = (template: DashboardSiteTemplate): string =>
  `${SITE_SURFACE_ORIGIN}${fillPath(APP_PATHS.TEMPLATE_CARD, { template: template.id })}`

export const templateCategoryLabel = (category: string): string =>
  (DASHBOARD_STARTER_CATEGORY_LABELS as Record<string, () => string>)[category]?.() ?? category

export const templateLookLabel = (look: string): string =>
  (DASHBOARD_STARTER_STYLE_LABELS as Record<string, () => string>)[look]?.() ?? look

export const templateSnippet = (template: DashboardSiteTemplate, look: string): string =>
  [
    `import { ${PRODUCT_CLASS} } from '${PRODUCT_PACKAGE}'`,
    '',
    `const ${PRODUCT_SLUG} = new ${PRODUCT_CLASS}()`,
    '',
    `const template = await ${PRODUCT_SLUG}.templates.create({`,
    `  name: ${JSON.stringify(template.name)},`,
    `  starter: ${JSON.stringify(template.id)},`,
    `  style: ${JSON.stringify(look)},`,
    '})',
  ].join('\n')

export const templatesRelatedTo = (
  template: DashboardSiteTemplate,
  count: number,
): DashboardSiteTemplate[] =>
  siteTemplatesIn(template.category)
    .filter((other) => other.id !== template.id)
    .slice(0, count)

export const templatesFeatured = (count: number): DashboardSiteTemplate[] =>
  SITE_TEMPLATES.categories
    .flatMap((category) => siteTemplatesIn(category).slice(0, 1))
    .slice(0, count)
