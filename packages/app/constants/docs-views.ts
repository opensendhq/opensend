import type { DocsViews } from '@/types/interfaces/docs'
import type { DocsView } from '@/types/types/docs'

export const DOCS_VIEWS: DocsViews = {
  RESOURCES: 'resources',
  SCOPES: 'scopes',
  KINDS: 'kinds',
  ERRORS: 'errors',
  EVENTS: 'events',
  METHODS: 'methods',
  COMMANDS: 'commands',
  TOOLS: 'tools',
  PLANS: 'plans',
  LANGUAGES: 'languages',
  FRAMEWORKS: 'frameworks',
  PLATFORMS: 'platforms',
  DNS_REGISTRARS: 'dns-registrars',
  DNS_CLOUDS: 'dns-clouds',
}

export const DOCS_LIGHT_VIEWS: DocsView[] = [
  DOCS_VIEWS.RESOURCES,
  DOCS_VIEWS.LANGUAGES,
  DOCS_VIEWS.FRAMEWORKS,
  DOCS_VIEWS.PLATFORMS,
  DOCS_VIEWS.DNS_REGISTRARS,
  DOCS_VIEWS.DNS_CLOUDS,
]

export const DOCS_VIEW_TABLE_FILE: string = 'docs-view-table'
