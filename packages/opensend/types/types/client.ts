import type {
  OpenSendOptions,
  OpenSendPage,
  OpenSendRequestOptions,
} from '#opensend/types/interfaces/client'
import type { OpenSendInputs, OpenSendOutputs } from '#opensend/types/interfaces/api.generated'

export type OpenSendCall = (...args: unknown[]) => Promise<unknown>

export type OpenSendFetch = (input: string | URL | Request, init?: RequestInit) => Promise<Response>

export type OpenSendNamespaces = Record<string, Record<string, OpenSendCall>>

export type OpenSendListCall<Input, Item> = (
  input: Input,
  options?: OpenSendRequestOptions,
) => Promise<OpenSendPage<Item>>

export type OpenSendOptionsOf<Input> = 'idempotencyKey' extends keyof Input
  ? OpenSendRequestOptions
  : Omit<OpenSendRequestOptions, 'idempotencyKey'>

export type OpenSendCallOf<Input, Output> = Input extends { id: string }
  ? keyof Omit<Input, 'id'> extends never
    ? {
        (id: string, options?: OpenSendOptionsOf<Input>): Promise<Output>
        (input: Input, options?: OpenSendOptionsOf<Input>): Promise<Output>
      }
    : Record<never, never> extends Omit<Input, 'id'>
      ? {
          (id: string, input?: Omit<Input, 'id'>, options?: OpenSendOptionsOf<Input>): Promise<Output>
          (input: Input, options?: OpenSendOptionsOf<Input>): Promise<Output>
        }
      : {
          (id: string, input: Omit<Input, 'id'>, options?: OpenSendOptionsOf<Input>): Promise<Output>
          (input: Input, options?: OpenSendOptionsOf<Input>): Promise<Output>
        }
  : Record<never, never> extends Input
    ? (input?: Input, options?: OpenSendOptionsOf<Input>) => Promise<Output>
    : (input: Input, options?: OpenSendOptionsOf<Input>) => Promise<Output>

export type OpenSendClient = {
  [Namespace in keyof OpenSendInputs]: {
    [Call in keyof OpenSendInputs[Namespace]]: OpenSendCallOf<
      OpenSendInputs[Namespace][Call],
      OpenSendOutputs[Namespace][Call & keyof OpenSendOutputs[Namespace]]
    >
  }
}

export type OpenSendConstructor = new (
  apiKey?: string,
  options?: OpenSendOptions,
) => OpenSendClient
