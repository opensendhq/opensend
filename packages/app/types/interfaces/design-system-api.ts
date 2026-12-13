import type { DocsSection } from '@/types/interfaces/docs'
import type {
  DesignSystemApiExamples,
  DesignSystemApiLanguage,
  DesignSystemApiParams,
} from '@/types/types/design-system-api'
import type { Icon } from '@phosphor-icons/react'
import type { DashboardScreen } from '@/types/types/dashboard'
import type { DashboardNamespace } from '@repo/api/types/types/dashboard-sets'
import type { Language } from '@repo/ui/types/types/docs'
import type { HttpMethod } from '@repo/ui/types/types/docs'

export interface DesignSystemApiLanguages {
  AGENTS: 'agents'
  CLI: 'cli'
  CURL: 'curl'
  NODE: 'node'
  PYTHON: 'python'
  RUBY: 'ruby'
  GO: 'go'
  PHP: 'php'
  JAVA: 'java'
  DOTNET: 'dotnet'
  RUST: 'rust'
}

export interface DesignSystemApiOperation {
  id: string
  title: string
  ask: string
  method: HttpMethod
  path: string
  call: string
  namespace?: string
  target?: string
  params?: DesignSystemApiParams
  tool?: string | null
  sdk?: boolean
}

export interface DashboardApiSection {
  title: string
  namespaces: DashboardNamespace[]
}

export interface DesignSystemApiResource {
  id: string
  title: string
  namespace: string
  operations: DesignSystemApiOperation[]
}

export interface DesignSystemApiLanguageEntry {
  value: DesignSystemApiLanguage
  label: string
  icon: Icon
  highlight: Language
}

export interface DashboardApiTabs {
  GUIDE: 'guide'
  API: 'api'
  SDKS: 'sdks'
  MCP: 'mcp'
}

export interface DashboardApiDocsLead {
  title: string
  lede: string
  href: string
}

export interface DashboardApiDocsGuide extends DashboardApiDocsLead {
  sections: DocsSection[]
}

export interface DashboardApiDocsContent {
  guide: DashboardApiDocsGuide | null
  api: DashboardApiDocsLead
  languages: Record<DesignSystemApiLanguage, DashboardApiDocsLead>
  examples: DesignSystemApiExamples
}

export interface DashboardApiLeadProps {
  lead: DashboardApiDocsLead | undefined
}

export interface DashboardApiGuideProps {
  guide: DashboardApiDocsGuide
}

export interface DesignSystemApiSetup {
  title: string
  note: string
  caption: string
  code: string
  highlight: Language
}

export interface DesignSystemApiState {
  language: DesignSystemApiLanguage
  setLanguage: (language: DesignSystemApiLanguage) => void
}

export interface DashboardApiProps {
  screen: DashboardScreen
  subject?: string
  onClose: () => void
}

export interface DashboardApiButtonProps {
  onClick: () => void
}
