import type { DashboardContext } from '#api/types/interfaces/dashboard'
import type {
  DashboardMcpConnection,
  DashboardRpcAnswer,
  DashboardRpcMessage,
} from '#api/types/interfaces/dashboard-surfaces'
import type { createOpenRouter } from '@openrouter/ai-sdk-provider'
import type { LanguageModel } from 'ai'

export type DashboardAskModel = LanguageModel

export type DashboardAskCompatibility = NonNullable<
  Parameters<typeof createOpenRouter>[0]
>['compatibility']

export type DashboardMcpTransport = (
  message: DashboardRpcMessage,
) => Promise<DashboardRpcAnswer | null>

export type DashboardAskConnect = (context: DashboardContext) => Promise<DashboardMcpConnection>
