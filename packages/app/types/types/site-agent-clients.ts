import type {
  SiteAgentClientIds,
  SiteAgentClientKinds,
  SiteAgentPasses,
  SiteAgentQuestionIds,
  SiteAgentWays,
} from '@/types/interfaces/site-agent-clients'

export type SiteAgentClientId = SiteAgentClientIds[keyof SiteAgentClientIds]

export type SiteAgentClientKind = SiteAgentClientKinds[keyof SiteAgentClientKinds]

export type SiteAgentPass = SiteAgentPasses[keyof SiteAgentPasses]

export type SiteAgentQuestionId = SiteAgentQuestionIds[keyof SiteAgentQuestionIds]

export type SiteAgentWay = SiteAgentWays[keyof SiteAgentWays]
