import type {
  DashboardMethod,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardDocsRun,
  DashboardDocsSent,
  DashboardDocsSnippets,
  DashboardDocsStarters,
} from '#api/types/interfaces/dashboard-docs'
import type { FakePlatform } from '#api/types/interfaces/fake-platform'
import type { OpenSendFetch } from '@open-send/sdk/types/types/client'

export interface DashboardDocsPost {
  url: string
  body: string
  headers: Record<string, string>
}

export interface DashboardDocsPlatformEvent {
  type: string
  data: Record<string, unknown>
}

export interface DashboardDocsAskTurn {
  text: string
  tool: string | null
  args: Record<string, unknown>
}

export interface DashboardDocsWorld {
  store: DashboardStore
  ports: DashboardPorts
  platform: FakePlatform
  posts: DashboardDocsPost[]
  sent: DashboardDocsSent[]
  prompts: unknown[]
  key: string
  through: (signedIn: boolean) => OpenSendFetch
  event: (type: string, data: Record<string, unknown>) => Promise<void>
}

export interface DashboardDocsPerson {
  name: string
  email: string
}

export interface DashboardDocsInvitation {
  id: string
  workspaceId: string
  workspace: string
  slug: string
  invitedBy: string
}

export interface DashboardDocsSource {
  methods: readonly DashboardMethod[]
  tools: readonly DashboardMethod[]
  runs: Map<string, DashboardDocsRun>
  posts: DashboardDocsPost[]
  secret: string
  snippets: DashboardDocsSnippets
  starters: DashboardDocsStarters
}

export interface DashboardDocsEventRun {
  posts: DashboardDocsPost[]
  secret: string
}
