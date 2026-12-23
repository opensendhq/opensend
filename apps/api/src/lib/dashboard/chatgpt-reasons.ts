import { CHATGPT_HINT_REASONS, CHATGPT_PLUGIN_REASONS_TITLE } from '#api/constants/chatgpt-plugin'
import { DASHBOARD_EFFECTS } from '#api/constants/dashboard-sets'
import { chatgptToolMethods } from '#api/lib/dashboard/chatgpt-tools'
import { dashboardToolOf } from '#api/lib/dashboard/mcp'
import type { DashboardMethod } from '#api/types/interfaces/dashboard'

const destructiveReasonOf = (method: DashboardMethod): string => {
  if (method.effect === DASHBOARD_EFFECTS.SEND) return CHATGPT_HINT_REASONS.SENDS
  if (method.effect === DASHBOARD_EFFECTS.DESTROY) return CHATGPT_HINT_REASONS.REMOVES
  return CHATGPT_HINT_REASONS.REPLACES
}

const reasonsOf = (method: DashboardMethod): string => {
  const { name, annotations } = dashboardToolOf(method, null)
  const { readOnlyHint, destructiveHint, openWorldHint } = annotations
  const kept = readOnlyHint ? CHATGPT_HINT_REASONS.READS : CHATGPT_HINT_REASONS.ADDS
  return [
    `## ${name}`,
    '',
    `- readOnlyHint ${readOnlyHint}: ${readOnlyHint ? CHATGPT_HINT_REASONS.READS : CHATGPT_HINT_REASONS.WRITES}`,
    `- destructiveHint ${destructiveHint}: ${destructiveHint ? destructiveReasonOf(method) : kept}`,
    `- openWorldHint ${openWorldHint}: ${openWorldHint ? CHATGPT_HINT_REASONS.REACHES : CHATGPT_HINT_REASONS.STAYS}`,
  ].join('\n')
}

export const chatgptReasons = (): string =>
  `${[CHATGPT_PLUGIN_REASONS_TITLE, ...chatgptToolMethods().map(reasonsOf)].join('\n\n')}\n`
