import {
  DASHBOARD_SITE_TEMPLATES_HEAD,
  DASHBOARD_SITE_TEMPLATES_HEAD_END,
  DASHBOARD_SITE_TEMPLATES_INDENT,
  DASHBOARD_SITE_TEMPLATES_PICTURE,
  DASHBOARD_SITE_TEMPLATES_PLACEHOLDER,
  DASHBOARD_SITE_TEMPLATES_STILL_LINKS,
} from '#api/constants/dashboard-site-templates'
import {
  DASHBOARD_STARTER_CATEGORY_ORDER,
  DASHBOARD_STARTER_STYLE_ORDER,
} from '#api/constants/dashboard-starter-kit'
import { compileDesign } from '#api/lib/dashboard/design-render'
import { starterDesign } from '#api/lib/dashboard/starter-build'
import { starterSourceHtml } from '#api/lib/dashboard/starter-source-html'
import { starterSourceReact } from '#api/lib/dashboard/starter-source-react'
import { starterDrawn, starterSpecs } from '#api/lib/dashboard/starters'
import type { DashboardDesignBlock } from '#api/types/interfaces/dashboard-design'
import type {
  DashboardSiteTemplate,
  DashboardSiteTemplateCode,
  DashboardSiteTemplatePreview,
  DashboardSiteTemplates,
} from '#api/types/interfaces/dashboard-site-templates'

const kindsIn = (blocks: DashboardDesignBlock[]): string[] =>
  blocks.flatMap((block) => [block.kind, ...kindsIn(block.children ?? [])])

const templateOf = async (id: string): Promise<DashboardSiteTemplate> => {
  const drawn = await starterDrawn({ id })
  const spec = (await starterSpecs()).find((entry) => entry.slug === id)

  return {
    id: drawn.id,
    name: drawn.name,
    description: drawn.description,
    category: drawn.category,
    subject: drawn.subject,
    preview: spec?.preview ?? '',
    style: drawn.style,
    variables: drawn.variables.map((variable) => ({
      name: variable.name,
      label: variable.label,
      kind: variable.kind,
      default: variable.default,
    })),
    kinds: [...new Set(kindsIn(drawn.design.body))].sort(),
  }
}

export const siteTemplates = async (): Promise<DashboardSiteTemplates> => {
  const specs = await starterSpecs()
  const items: DashboardSiteTemplate[] = []
  for (const spec of specs) items.push(await templateOf(spec.slug))

  return {
    looks: [...DASHBOARD_STARTER_STYLE_ORDER],
    categories: DASHBOARD_STARTER_CATEGORY_ORDER.filter((category) =>
      items.some((item) => item.category === category),
    ),
    items,
  }
}

const shownOnSite = (html: string): string =>
  html
    .replace(DASHBOARD_SITE_TEMPLATES_PICTURE, `$1${DASHBOARD_SITE_TEMPLATES_PLACEHOLDER}$2`)
    .replace(
      DASHBOARD_SITE_TEMPLATES_HEAD_END,
      `${DASHBOARD_SITE_TEMPLATES_STILL_LINKS}${DASHBOARD_SITE_TEMPLATES_HEAD_END}`,
    )

export const siteTemplatePreviews = async (): Promise<DashboardSiteTemplatePreview[]> => {
  const specs = await starterSpecs()
  const previews: DashboardSiteTemplatePreview[] = []
  for (const spec of specs) {
    for (const style of DASHBOARD_STARTER_STYLE_ORDER) {
      const drawn = await starterDrawn({ id: spec.slug, style })
      previews.push({ id: spec.slug, style, html: shownOnSite(drawn.html) })
    }
  }
  return previews
}

export const siteTemplateCodes = async (): Promise<DashboardSiteTemplateCode[]> => {
  const specs = await starterSpecs()
  const codes: DashboardSiteTemplateCode[] = []
  for (const spec of specs) {
    for (const style of DASHBOARD_STARTER_STYLE_ORDER) {
      const design = starterDesign(spec, style)
      const { html, text } = await compileDesign(design)
      codes.push({
        id: spec.slug,
        style,
        source: { html: starterSourceHtml(html), react: starterSourceReact(spec, design), text },
      })
    }
  }
  return codes
}

export const siteTemplateCodeFile = ({ source }: DashboardSiteTemplateCode): string =>
  `${JSON.stringify(source)}\n`

export const siteTemplatesFile = (templates: DashboardSiteTemplates): string =>
  `${DASHBOARD_SITE_TEMPLATES_HEAD.join('\n')}${JSON.stringify(templates, null, DASHBOARD_SITE_TEMPLATES_INDENT)}\n`
