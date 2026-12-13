import { DASHBOARD_API_SECTIONS } from '@/constants/dashboard-api'
import {
  DASHBOARD_API_GUIDES,
  DASHBOARD_API_LANGUAGE_PAGES,
} from '@/constants/dashboard-api-docs'
import { DESIGN_SYSTEM_API_LANGUAGES } from '@/constants/design-system-api'
import { DOCS_FACES } from '@/constants/docs'
import { docsFaceMethods, docsFaceResourcePath } from '@/constants/docs-faces'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_METHODS } from '@/constants/docs-methods.generated'
import { docsPagePath } from '@/constants/docs-nav'
import type {
  DashboardApiDocsContent,
  DashboardApiDocsGuide,
  DashboardApiDocsLead,
} from '@/types/interfaces/design-system-api'
import type { DocsPage } from '@/types/interfaces/docs'
import type { DesignSystemApiExamples } from '@/types/types/design-system-api'
import type { DocsFace } from '@/types/types/docs'

const leadOf = (page: DocsPage): DashboardApiDocsLead => ({
  title: page.title,
  lede: page.lede,
  href: docsPagePath(page.slug),
})

const guideOf = (page: DocsPage): DashboardApiDocsGuide => ({
  ...leadOf(page),
  sections: page.sections,
})

const faceLeadOf = (screen: string, face: DocsFace, page: DocsPage): DashboardApiDocsLead => {
  const namespace = DASHBOARD_API_SECTIONS()[screen]?.namespaces[0]
  const resource = DOCS_INDEX.resources.find((candidate) => candidate.namespace === namespace)

  return resource && docsFaceMethods(face, resource.methods).length > 0
    ? {
        title: resource.title,
        lede: resource.summary,
        href: docsFaceResourcePath(face, resource.id),
      }
    : leadOf(page)
}

export const dashboardApiExamples = (): DesignSystemApiExamples =>
  Object.fromEntries(
    Object.values(DOCS_METHODS)
      .flat()
      .map((method) => [
        method.name,
        {
          [DESIGN_SYSTEM_API_LANGUAGES.PYTHON]: method.example.python ?? '',
          [DESIGN_SYSTEM_API_LANGUAGES.RUBY]: method.example.ruby ?? '',
          [DESIGN_SYSTEM_API_LANGUAGES.GO]: method.example.go ?? '',
          [DESIGN_SYSTEM_API_LANGUAGES.PHP]: method.example.php ?? '',
          [DESIGN_SYSTEM_API_LANGUAGES.JAVA]: method.example.java ?? '',
          [DESIGN_SYSTEM_API_LANGUAGES.DOTNET]: method.example.dotnet ?? '',
          [DESIGN_SYSTEM_API_LANGUAGES.RUST]: method.example.rust ?? '',
        },
      ]),
  )

const sdkLeadOf = (screen: string): DashboardApiDocsLead =>
  faceLeadOf(screen, DOCS_FACES.SDK, DASHBOARD_API_LANGUAGE_PAGES[DESIGN_SYSTEM_API_LANGUAGES.NODE])

export const dashboardApiDocsOf = (screen: string): DashboardApiDocsContent => {
  const guide = DASHBOARD_API_GUIDES[screen]

  return {
    guide: guide ? guideOf(guide) : null,
    api: faceLeadOf(
      screen,
      DOCS_FACES.REST,
      DASHBOARD_API_LANGUAGE_PAGES[DESIGN_SYSTEM_API_LANGUAGES.CURL],
    ),
    languages: {
      [DESIGN_SYSTEM_API_LANGUAGES.AGENTS]: faceLeadOf(
        screen,
        DOCS_FACES.MCP,
        DASHBOARD_API_LANGUAGE_PAGES[DESIGN_SYSTEM_API_LANGUAGES.AGENTS],
      ),
      [DESIGN_SYSTEM_API_LANGUAGES.CLI]: faceLeadOf(
        screen,
        DOCS_FACES.CLI,
        DASHBOARD_API_LANGUAGE_PAGES[DESIGN_SYSTEM_API_LANGUAGES.CLI],
      ),
      [DESIGN_SYSTEM_API_LANGUAGES.CURL]: faceLeadOf(
        screen,
        DOCS_FACES.REST,
        DASHBOARD_API_LANGUAGE_PAGES[DESIGN_SYSTEM_API_LANGUAGES.CURL],
      ),
      [DESIGN_SYSTEM_API_LANGUAGES.NODE]: sdkLeadOf(screen),
      [DESIGN_SYSTEM_API_LANGUAGES.PYTHON]: sdkLeadOf(screen),
      [DESIGN_SYSTEM_API_LANGUAGES.RUBY]: sdkLeadOf(screen),
      [DESIGN_SYSTEM_API_LANGUAGES.GO]: sdkLeadOf(screen),
      [DESIGN_SYSTEM_API_LANGUAGES.PHP]: sdkLeadOf(screen),
      [DESIGN_SYSTEM_API_LANGUAGES.JAVA]: sdkLeadOf(screen),
      [DESIGN_SYSTEM_API_LANGUAGES.DOTNET]: sdkLeadOf(screen),
      [DESIGN_SYSTEM_API_LANGUAGES.RUST]: sdkLeadOf(screen),
    },
    examples: dashboardApiExamples(),
  }
}
