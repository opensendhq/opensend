import {
  CHATGPT_ADDING_METHODS,
  CHATGPT_REACHING_METHODS,
  CHATGPT_REWRITES,
  CHATGPT_TOOL_NOTES,
  CHATGPT_TOOL_WORDING,
  isChatgptTool,
} from '#api/constants/chatgpt-tools'
import { dashboardToolMethods } from '#api/lib/dashboard/methods'
import type { DashboardMethod } from '#api/types/interfaces/dashboard'

const describedForChatgpt = ({ name, description, asTool }: DashboardMethod): string => {
  const notes = CHATGPT_TOOL_NOTES.filter(({ methods }) => methods.includes(name))
  return [asTool?.description ?? description, ...notes.map(({ note }) => note)].join(' ')
}

const asChatgptMethod = (method: DashboardMethod): DashboardMethod => ({
  ...method,
  hints: {
    ...method.hints,
    ...(CHATGPT_ADDING_METHODS.includes(method.name) ? { destructive: false } : {}),
    ...(CHATGPT_REACHING_METHODS.includes(method.name) ? { openWorld: true } : {}),
  },
  asTool: {
    ...method.asTool,
    description: describedForChatgpt(method),
    ...CHATGPT_TOOL_WORDING[method.name],
    rewrites: CHATGPT_REWRITES,
  },
})

const chatgptMethods: readonly DashboardMethod[] = dashboardToolMethods()
  .filter((method) => isChatgptTool(method.name))
  .map(asChatgptMethod)

export const chatgptToolMethods = (): readonly DashboardMethod[] => chatgptMethods
