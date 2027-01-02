import type { DashboardContext } from '#api/types/interfaces/dashboard'
import type {
  DashboardAskFileKinds,
  DashboardAskFileTypes,
} from '#api/types/interfaces/dashboard-ask'
import type {
  DashboardMcpConnection,
  DashboardRpcAnswer,
  DashboardRpcMessage,
} from '#api/types/interfaces/dashboard-surfaces'
import type { createOpenRouter } from '@openrouter/ai-sdk-provider'
import type { FilePart, LanguageModel, TextPart } from 'ai'

export type DashboardAskModel = LanguageModel

export type DashboardAskDocsRead = (path: string) => Promise<string | null>

export type DashboardAskFileKind = DashboardAskFileKinds[keyof DashboardAskFileKinds]

export type DashboardAskFileType = DashboardAskFileTypes[keyof DashboardAskFileTypes]

export type DashboardAskPart = TextPart | FilePart

export type DashboardAskCompatibility = NonNullable<
  Parameters<typeof createOpenRouter>[0]
>['compatibility']

export type DashboardMcpTransport = (
  message: DashboardRpcMessage,
) => Promise<DashboardRpcAnswer | null>

export type DashboardAskConnect = (context: DashboardContext) => Promise<DashboardMcpConnection>
