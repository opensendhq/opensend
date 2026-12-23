import type {
  SiteAgentClientIds,
  SiteAgentClientKinds,
  SiteAgentPasses,
  SiteAgentWays,
} from '@/types/interfaces/site-agent-clients'

export type SiteAgentClientId = SiteAgentClientIds[keyof SiteAgentClientIds]

export type SiteAgentClientKind = SiteAgentClientKinds[keyof SiteAgentClientKinds]

export type SiteAgentPass = SiteAgentPasses[keyof SiteAgentPasses]

export type SiteAgentWay = SiteAgentWays[keyof SiteAgentWays]
