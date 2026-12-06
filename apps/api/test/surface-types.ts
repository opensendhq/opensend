import type { OpenSendInputs, OpenSendOutputs } from '@open-send/opensend'
import type {
  OpenSendInputs as PublishedInputs,
  OpenSendOutputs as PublishedOutputs,
} from '#api/testing/surface/published-types.generated'

type None<Found extends never> = Found

type Gone<Published, Current> = {
  [Namespace in keyof Published]: Namespace extends keyof Current
    ? {
        [Call in keyof Published[Namespace]]: Call extends keyof Current[Namespace]
          ? never
          : `${Namespace & string}.${Call & string}`
      }[keyof Published[Namespace]]
    : `${Namespace & string}`
}[keyof Published]

type Unfit<From, To> = {
  [Namespace in keyof From & keyof To]: {
    [Call in keyof From[Namespace] & keyof To[Namespace]]: [From[Namespace][Call]] extends [
      To[Namespace][Call],
    ]
      ? never
      : `${Namespace & string}.${Call & string}`
  }[keyof From[Namespace] & keyof To[Namespace]]
}[keyof From & keyof To]

export type PublishedMethodsRemain = None<Gone<PublishedInputs, OpenSendInputs>>

export type PublishedInputsStillFit = None<Unfit<PublishedInputs, OpenSendInputs>>

export type CurrentOutputsFitThePublished = None<Unfit<OpenSendOutputs, PublishedOutputs>>
