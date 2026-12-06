import type { OpenSendInputs, OpenSendOutputs } from '@open-send/opensend'
import type { DashboardInputs, DashboardOutputs } from '#api/types/types/dashboard-trpc'

type Same<Left, Right> = [Left] extends [Right] ? ([Right] extends [Left] ? true : false) : false

type Fits<Narrow, Wide> = [Narrow] extends [Wide] ? true : false

type Expect<Names extends never> = Names

type Shared<Api, Sdk> = {
  [Namespace in keyof Api & keyof Sdk]: Pick<Api[Namespace], keyof Api[Namespace] & keyof Sdk[Namespace]>
}

type Mismatches<Api, Sdk, Exact extends boolean> = {
  [Namespace in keyof Api | keyof Sdk]: Namespace extends keyof Api & keyof Sdk
    ? {
        [Call in keyof Api[Namespace] | keyof Sdk[Namespace]]: Call extends keyof Api[Namespace] &
          keyof Sdk[Namespace]
          ? (
              Exact extends true
                ? Same<Api[Namespace][Call], Sdk[Namespace][Call]>
                : Fits<Api[Namespace][Call], Sdk[Namespace][Call]>
            ) extends true
            ? never
            : `${Namespace & string}.${Call & string}`
          : `${Namespace & string}.${Call & string}`
      }[keyof Api[Namespace] | keyof Sdk[Namespace]]
    : `${Namespace & string}`
}[keyof Api | keyof Sdk]

export type SdkInputsMatchTheApi = Expect<Mismatches<Shared<DashboardInputs, OpenSendInputs>, OpenSendInputs, true>>

export type SdkOutputsHoldTheApi = Expect<Mismatches<Shared<DashboardOutputs, OpenSendOutputs>, OpenSendOutputs, false>>
