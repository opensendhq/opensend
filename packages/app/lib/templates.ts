import { DASHBOARD_STARTER_CATEGORY_LABELS, DASHBOARD_STARTER_STYLE_LABELS } from '@/constants/dashboard-starters'
import {
  TEMPLATE_NAME_CAPITALS,
  TEMPLATE_NAMED_COUNT,
  TEMPLATE_NOTE_TAG_BREAKS,
} from '@/constants/templates'
import { TEMPLATE_CATEGORY_TITLES } from '@/constants/templates-categories'
import { SITE_SURFACE_ORIGIN } from '@/constants/web-surfaces'
import { SITE_TEMPLATES } from '@/constants/site-templates.generated'
import { templatePathOf, templateThumbPathOf } from '@/lib/template-addresses'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { PRODUCT_CLASS, PRODUCT_PACKAGE, PRODUCT_SLUG } from '@repo/api/constants/product-config'
import type { DashboardSiteTemplate } from '@repo/api/types/interfaces/dashboard-site-templates'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'

export const siteTemplates = (): DashboardSiteTemplate[] => SITE_TEMPLATES.items

export const siteTemplateLooks = (): string[] => SITE_TEMPLATES.looks

export const siteTemplateCategories = (): string[] => SITE_TEMPLATES.categories

export const siteTemplateOf = (id: string | undefined): DashboardSiteTemplate | null =>
  SITE_TEMPLATES.items.find((template) => template.id === id) ?? null

export const siteTemplatesIn = (category: string): DashboardSiteTemplate[] =>
  SITE_TEMPLATES.items.filter((template) => template.category === category)

export const siteTemplateCategoryOf = (category: string | undefined): string | null =>
  SITE_TEMPLATES.categories.find((entry) => entry === category) ?? null

export const templatePath = (template: DashboardSiteTemplate): string => templatePathOf(template.id)

export const templateCategoryPath = (category: string): string =>
  `${SITE_SURFACE_ORIGIN}${fillPath(APP_PATHS.TEMPLATE_CATEGORY, { category })}`

export const templatePreviewPath = (template: DashboardSiteTemplate, look: string): string =>
  `${SITE_SURFACE_ORIGIN}${fillPath(APP_PATHS.TEMPLATE_PREVIEW, { template: template.id, style: look })}`

export const templateCodePath = (template: DashboardSiteTemplate, look: string): string =>
  `${SITE_SURFACE_ORIGIN}${fillPath(APP_PATHS.TEMPLATE_CODE, { template: template.id, style: look })}`

export const templateThumbPath = (template: DashboardSiteTemplate): string =>
  templateThumbPathOf(template.id)

export const templateCardPath = (template: DashboardSiteTemplate): string =>
  `${SITE_SURFACE_ORIGIN}${fillPath(APP_PATHS.TEMPLATE_CARD, { template: template.id })}`

export const templateCategoryLabel = (category: string): string =>
  (DASHBOARD_STARTER_CATEGORY_LABELS as Record<string, () => string>)[category]?.() ?? category

export const templateCategoryTitle = (category: string): string =>
  (TEMPLATE_CATEGORY_TITLES as Record<string, () => string>)[category]?.() ?? category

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

export const templateVariableItems = ({
  variables,
}: DashboardSiteTemplate): PropertyListItem[] =>
  variables.map(({ name, label }) => ({
    id: name,
    label,
    value: `{{${name}}}`,
    copy: `{{${name}}}`,
    mono: true,
  }))

const withinSentence = (name: string): string =>
  TEMPLATE_NAME_CAPITALS.test(name) ? name : `${name.charAt(0).toLowerCase()}${name.slice(1)}`

export const templateNamesIn = (category: string): string =>
  siteTemplatesIn(category)
    .slice(0, TEMPLATE_NAMED_COUNT)
    .map(({ name }) => withinSentence(name))
    .join(', ')

export const templatesRelatedTo = (
  template: DashboardSiteTemplate,
  count: number,
): DashboardSiteTemplate[] => {
  const kind = siteTemplatesIn(template.category)
  const place = kind.indexOf(template)
  return [...kind.slice(place + 1), ...kind.slice(0, place)].slice(0, count)
}

export const templateNoteTag = (id: string): string =>
  id.replace(TEMPLATE_NOTE_TAG_BREAKS, (_, letter: string) => letter.toUpperCase())

export const templateNoteLinks = (): Record<string, string> =>
  Object.fromEntries(
    siteTemplates().map((template) => [templateNoteTag(template.id), templatePath(template)]),
  )

export const templatesFeatured = (count: number): DashboardSiteTemplate[] =>
  SITE_TEMPLATES.categories
    .flatMap((category) => siteTemplatesIn(category).slice(0, 1))
    .slice(0, count)
