import {
  CHATGPT_ADDING_METHODS,
  CHATGPT_REACHING_METHODS,
  CHATGPT_REWRITES,
  CHATGPT_STARTING_METHODS,
  CHATGPT_STARTS_NOTE,
  CHATGPT_TOOL_WORDING,
  isChatgptTool,
} from '#api/constants/chatgpt-tools'
import { dashboardToolMethods } from '#api/lib/dashboard/methods'
import type { DashboardMethod } from '#api/types/interfaces/dashboard'

const asChatgptMethod = (method: DashboardMethod): DashboardMethod => ({
  ...method,
  hints: {
    ...method.hints,
    ...(CHATGPT_ADDING_METHODS.includes(method.name) ? { destructive: false } : {}),
    ...(CHATGPT_REACHING_METHODS.includes(method.name) ? { openWorld: true } : {}),
  },
  asTool: {
    ...method.asTool,
    ...CHATGPT_TOOL_WORDING[method.name],
    rewrites: CHATGPT_REWRITES,
    ...(CHATGPT_STARTING_METHODS.includes(method.name)
      ? {
          description: `${method.asTool?.description ?? method.description} ${CHATGPT_STARTS_NOTE}`,
        }
      : {}),
  },
})

const chatgptMethods: readonly DashboardMethod[] = dashboardToolMethods()
  .filter((method) => isChatgptTool(method.name))
  .map(asChatgptMethod)

export const chatgptToolMethods = (): readonly DashboardMethod[] => chatgptMethods
