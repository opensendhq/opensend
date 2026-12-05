import type {
  SiteAgentClientIds,
  SiteAgentClientKinds,
  SiteAgentWays,
} from '@/types/interfaces/site-agent-clients'

export type SiteAgentClientId = SiteAgentClientIds[keyof SiteAgentClientIds]

export type SiteAgentClientKind = SiteAgentClientKinds[keyof SiteAgentClientKinds]

export type SiteAgentWay = SiteAgentWays[keyof SiteAgentWays]
