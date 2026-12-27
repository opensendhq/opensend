import { DASHBOARD_ASK_CHANGE_STATES } from '@/constants/dashboard-ask'
import {
  DOCS_SCENE_ASK_ANSWER_ID,
  DOCS_SCENE_ASK_CHANGE_QUESTION,
  DOCS_SCENE_ASK_FILE,
  DOCS_SCENE_ASK_FILE_ANSWER,
  DOCS_SCENE_ASK_FILE_QUESTION,
  DOCS_SCENE_ASK_FILE_ROWS,
  DOCS_SCENE_ASK_QUESTION_ID,
} from '@/constants/docs-scenes'
import { DOCS_SAMPLE_API_KEYS_CREATE } from '@/constants/docs-samples/api-keys.generated'
import { DOCS_SAMPLE_ASK_SEND } from '@/constants/docs-samples/ask.generated'
import { DOCS_SAMPLE_CONTACTS_CREATE } from '@/constants/docs-samples/contacts.generated'
import {
  DOCS_SAMPLE_IMPORTS_GET,
  DOCS_SAMPLE_IMPORTS_INSPECT,
} from '@/constants/docs-samples/imports.generated'
import { DOCS_SAMPLE_SERVER_GET } from '@/constants/docs-samples/server.generated'
import { DOCS_SAMPLE_WORKSPACE_GET } from '@/constants/docs-samples/workspace.generated'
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
  const answer = DOCS_SAMPLE_IMPORTS_INSPECT.example.response
  try {
    return JSON.parse(answer) as DashboardApiInventory
  } catch {
    return null
  }
}

export const docsSceneImport = (): DashboardApiImport | null => {
  const answer = DOCS_SAMPLE_IMPORTS_GET.example.response
  try {
    return JSON.parse(answer) as DashboardApiImport
  } catch {
    return null
  }
}

export const docsSceneUsage = (): DashboardUsageView | null => {
  const answer = DOCS_SAMPLE_WORKSPACE_GET.example.response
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
  const answer = DOCS_SAMPLE_SERVER_GET.example.response
  try {
    return JSON.parse(answer) as DashboardApiServer
  } catch {
    return null
  }
}

export const docsSceneAskAnswer = (): DesignSystemAskEntry[] => {
  const method = DOCS_SAMPLE_ASK_SEND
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
  const method = DOCS_SAMPLE_API_KEYS_CREATE
  if (!method.example.mcp) return []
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
  const method = DOCS_SAMPLE_CONTACTS_CREATE
  const [first] = DOCS_SCENE_ASK_FILE_ROWS
  if (!first) return []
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
