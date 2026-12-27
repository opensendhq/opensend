import type {
  DashboardApiDocsContent,
  DashboardApiDocsGuide,
  DashboardApiDocsLead,
} from '@/types/interfaces/design-system-api'
import { DASHBOARD_API_GUIDES, DASHBOARD_API_LANGUAGE_PAGES } from '@/constants/dashboard-api-docs'
import type { DesignSystemApiExamples } from '@/types/types/design-system-api'
import { docsFaceMethods, docsFaceResourcePath } from '@/constants/docs-faces'
import { DASHBOARD_API_SECTIONS } from '@/constants/dashboard-api-sections'
import { DESIGN_SYSTEM_API_LANGUAGES } from '@/constants/design-system-api'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import { DOCS_SAMPLES } from '@/constants/docs-samples.generated'
import type { DocsPage } from '@/types/interfaces/docs'
import { docsPagePath } from '@/constants/docs-nav'
import type { DocsFace } from '@/types/types/docs'
import { DOCS_FACES } from '@/constants/docs'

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
  const resource = DOCS_RESOURCES.find((candidate) => candidate.namespace === namespace)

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
    DOCS_SAMPLES.map(({ name, example }) => [
      name,
      {
        [DESIGN_SYSTEM_API_LANGUAGES.PYTHON]: example.python ?? '',
        [DESIGN_SYSTEM_API_LANGUAGES.RUBY]: example.ruby ?? '',
        [DESIGN_SYSTEM_API_LANGUAGES.GO]: example.go ?? '',
        [DESIGN_SYSTEM_API_LANGUAGES.PHP]: example.php ?? '',
        [DESIGN_SYSTEM_API_LANGUAGES.JAVA]: example.java ?? '',
        [DESIGN_SYSTEM_API_LANGUAGES.DOTNET]: example.dotnet ?? '',
        [DESIGN_SYSTEM_API_LANGUAGES.RUST]: example.rust ?? '',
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
