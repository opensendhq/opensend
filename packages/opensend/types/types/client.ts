import type { OpenSendOptions, OpenSendRequestOptions } from '#opensend/types/interfaces/client'
import type { DashboardInputs, DashboardOutputs } from '@repo/api/types/types/dashboard-trpc'

export type OpenSendCall = (...args: unknown[]) => Promise<unknown>

export type OpenSendFetch = (input: string | URL | Request, init?: RequestInit) => Promise<Response>

export type OpenSendNamespaces = Record<string, Record<string, OpenSendCall>>

export type OpenSendCallOf<Input, Output> = Input extends { id: string }
  ? {
      (
        id: string,
        input?: Omit<Input, 'id'>,
        options?: OpenSendRequestOptions,
      ): Promise<Output>
      (input: Input, options?: OpenSendRequestOptions): Promise<Output>
    }
  : Record<never, never> extends Input
    ? (input?: Input, options?: OpenSendRequestOptions) => Promise<Output>
    : (input: Input, options?: OpenSendRequestOptions) => Promise<Output>

export type OpenSendClient = {
  [Namespace in keyof DashboardInputs]: {
    [Call in keyof DashboardInputs[Namespace]]: OpenSendCallOf<
      DashboardInputs[Namespace][Call],
      DashboardOutputs[Namespace][Call & keyof DashboardOutputs[Namespace]]
    >
  }
}

export type OpenSendConstructor = new (
  apiKey?: string,
  options?: OpenSendOptions,
) => OpenSendClient
