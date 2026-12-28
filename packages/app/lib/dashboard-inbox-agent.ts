import type { DashboardInboxAgentValues } from '@/types/interfaces/dashboard-inboxes'
import type { DashboardApiInbox } from '@/types/types/dashboard-api'

export const agentValuesOf = (agent: DashboardApiInbox['agent']): DashboardInboxAgentValues => ({
  instructions: agent.instructions ?? '',
  tone: agent.tone,
  actions: agent.actions,
})

export const agentRuns = ({ instructions, actions }: DashboardInboxAgentValues): boolean =>
  instructions.trim() !== '' && actions.length > 0

export const agentSame = (
  left: DashboardInboxAgentValues,
  right: DashboardInboxAgentValues,
): boolean =>
  left.instructions.trim() === right.instructions.trim() &&
  left.tone === right.tone &&
  left.actions.length === right.actions.length &&
  left.actions.every((action) => right.actions.includes(action))
