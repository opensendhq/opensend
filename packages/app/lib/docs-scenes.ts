import { DASHBOARD_ASK_CHANGE_STATES } from '@/constants/dashboard-ask'
import { docsMethodNamed } from '@/constants/docs'
import {
  DOCS_SCENE_ASK_ANSWER_ID,
  DOCS_SCENE_ASK_CHANGE_METHOD,
  DOCS_SCENE_ASK_CHANGE_QUESTION,
  DOCS_SCENE_ASK_FILE,
  DOCS_SCENE_ASK_FILE_ANSWER,
  DOCS_SCENE_ASK_FILE_METHOD,
  DOCS_SCENE_ASK_FILE_QUESTION,
  DOCS_SCENE_ASK_FILE_ROWS,
  DOCS_SCENE_ASK_METHOD,
  DOCS_SCENE_ASK_QUESTION_ID,
  DOCS_SCENE_IMPORT_METHOD,
  DOCS_SCENE_INVENTORY_METHOD,
  DOCS_SCENE_SCROLL_MARGIN,
  DOCS_SCENE_SERVER_METHOD,
  DOCS_SCENE_TALL_START,
  DOCS_SCENE_WORKSPACE_METHOD,
} from '@/constants/docs-scenes'
import { askAnswerOf } from '@/lib/dashboard-ask'
import { dashboardPeriodOf, dashboardUsageViewOf } from '@/lib/dashboard-usage'
import { docsTesterSample } from '@/lib/docs-tester'
import type { DocsSceneToolCall } from '@/types/interfaces/docs'
import type { DesignSystemAskEntry } from '@/types/interfaces/design-system-ask'
import type { DashboardUsageView } from '@/types/interfaces/dashboard-live'
import type {
  DashboardApiAskReply,
  DashboardApiAskRequest,
  DashboardApiImport,
  DashboardApiInventory,
  DashboardApiServer,
  DashboardApiWorkspace,
} from '@/types/types/dashboard-api'
import { DASHBOARD_ASK_CONFIRM_TEXT } from '@repo/api/constants/dashboard-ask'
import { DASHBOARD_EFFECTS } from '@repo/api/constants/dashboard-sets'
import { valuesOf } from '@repo/api/constants/sets'
import { ASK_ROLES } from '@repo/ui/constants/ask'

export const docsSceneInventory = (): DashboardApiInventory | null => {
  const answer = docsMethodNamed(DOCS_SCENE_INVENTORY_METHOD)?.example.response
  if (!answer) return null
  try {
    return JSON.parse(answer) as DashboardApiInventory
  } catch {
    return null
  }
}

export const docsSceneImport = (): DashboardApiImport | null => {
  const answer = docsMethodNamed(DOCS_SCENE_IMPORT_METHOD)?.example.response
  if (!answer) return null
  try {
    return JSON.parse(answer) as DashboardApiImport
  } catch {
    return null
  }
}

export const docsSceneUsage = (): DashboardUsageView | null => {
  const answer = docsMethodNamed(DOCS_SCENE_WORKSPACE_METHOD)?.example.response
  if (!answer) return null
  try {
    const workspace = JSON.parse(answer) as DashboardApiWorkspace
    const renewsAt = workspace.plan.renewsAt
    if (!renewsAt) return null
    return dashboardUsageViewOf(
      workspace,
      undefined,
      dashboardPeriodOf(renewsAt, Date.parse(renewsAt)),
    )
  } catch {
    return null
  }
}

export const docsSceneServer = (): DashboardApiServer | null => {
  const answer = docsMethodNamed(DOCS_SCENE_SERVER_METHOD)?.example.response
  if (!answer) return null
  try {
    return JSON.parse(answer) as DashboardApiServer
  } catch {
    return null
  }
}

export const docsSceneAskAnswer = (): DesignSystemAskEntry[] => {
  const method = docsMethodNamed(DOCS_SCENE_ASK_METHOD)
  if (!method) return []
  try {
    const asked = JSON.parse(docsTesterSample(method).body) as DashboardApiAskRequest
    const reply = JSON.parse(method.example.response) as DashboardApiAskReply
    return [
      {
        id: DOCS_SCENE_ASK_QUESTION_ID,
        role: ASK_ROLES.USER,
        text: asked.messages.at(-1)?.text ?? '',
      },
      { id: DOCS_SCENE_ASK_ANSWER_ID, role: ASK_ROLES.ASSISTANT, ...askAnswerOf(reply) },
    ]
  } catch {
    return []
  }
}

export const docsSceneAskChange = (): DesignSystemAskEntry[] => {
  const method = docsMethodNamed(DOCS_SCENE_ASK_CHANGE_METHOD)
  if (!method?.example.mcp) return []
  try {
    const call = JSON.parse(method.example.mcp) as DocsSceneToolCall
    return [
      {
        id: DOCS_SCENE_ASK_QUESTION_ID,
        role: ASK_ROLES.USER,
        text: DOCS_SCENE_ASK_CHANGE_QUESTION,
      },
      {
        id: DOCS_SCENE_ASK_ANSWER_ID,
        role: ASK_ROLES.ASSISTANT,
        text: DASHBOARD_ASK_CONFIRM_TEXT,
        steps: [],
        change: {
          call: method.name,
          title: method.title,
          description: method.description,
          effect:
            valuesOf(DASHBOARD_EFFECTS).find((effect) => effect === method.effect) ??
            DASHBOARD_EFFECTS.WRITE,
          input: call.arguments,
          state: DASHBOARD_ASK_CHANGE_STATES.WAITING,
        },
      },
    ]
  } catch {
    return []
  }
}

export const docsSceneAskFile = (): DesignSystemAskEntry[] => {
  const method = docsMethodNamed(DOCS_SCENE_ASK_FILE_METHOD)
  const [first] = DOCS_SCENE_ASK_FILE_ROWS
  if (!method || !first) return []
  return [
    {
      id: DOCS_SCENE_ASK_QUESTION_ID,
      role: ASK_ROLES.USER,
      text: DOCS_SCENE_ASK_FILE_QUESTION,
      files: [DOCS_SCENE_ASK_FILE],
    },
    {
      id: DOCS_SCENE_ASK_ANSWER_ID,
      role: ASK_ROLES.ASSISTANT,
      text: DOCS_SCENE_ASK_FILE_ANSWER,
      steps: [],
      change: {
        call: method.name,
        title: method.title,
        description: method.description,
        effect:
          valuesOf(DASHBOARD_EFFECTS).find((effect) => effect === method.effect) ??
          DASHBOARD_EFFECTS.WRITE,
        input: first,
        batch: DOCS_SCENE_ASK_FILE_ROWS,
        state: DASHBOARD_ASK_CHANGE_STATES.WAITING,
      },
    },
  ]
}

export const docsSceneScrollTop = (frame: HTMLElement, marked: HTMLElement): number => {
  const top = marked.getBoundingClientRect().top - frame.getBoundingClientRect().top + frame.scrollTop
  const bottom = top + marked.offsetHeight
  const room = frame.clientHeight - DOCS_SCENE_SCROLL_MARGIN
  const begun = top >= frame.scrollTop + DOCS_SCENE_SCROLL_MARGIN
  if (begun && bottom <= frame.scrollTop + room) return frame.scrollTop
  const tall = marked.offsetHeight > room - DOCS_SCENE_SCROLL_MARGIN
  const high = top <= frame.scrollTop + frame.clientHeight * DOCS_SCENE_TALL_START
  if (tall && begun && high) return frame.scrollTop
  return Math.max(0, Math.min(top - DOCS_SCENE_SCROLL_MARGIN, bottom - room))
}
