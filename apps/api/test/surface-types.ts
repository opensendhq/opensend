import type { OpenSendInputs, OpenSendOutputs } from '@open-send/sdk'
import type {
  OpenSendInputs as PublishedInputs,
  OpenSendOutputs as PublishedOutputs,
} from '#api/testing/surface/published-types.generated'

type None<Found extends never> = Found

type Some<Found extends true> = Found

type Gone<Published, Current> = {
  [Namespace in keyof Published]: Namespace extends keyof Current
    ? {
        [Call in keyof Published[Namespace]]: Call extends keyof Current[Namespace]
          ? never
          : `${Namespace & string}.${Call & string}`
      }[keyof Published[Namespace]]
    : `${Namespace & string}`
}[keyof Published]

type Widened<Value> = Value extends string
  ? string
  : Value extends readonly (infer Item)[]
    ? Widened<Item>[]
    : Value extends object
      ? { [Key in keyof Value]: Widened<Value[Key]> }
      : Value

type Unfit<From, To> = {
  [Namespace in keyof From & keyof To]: {
    [Call in keyof From[Namespace] & keyof To[Namespace]]: [From[Namespace][Call]] extends [
      To[Namespace][Call],
    ]
      ? never
      : `${Namespace & string}.${Call & string}`
  }[keyof From[Namespace] & keyof To[Namespace]]
}[keyof From & keyof To]

export type PublishedTypesAreRecorded = Some<
  keyof PublishedInputs extends never ? false : keyof PublishedOutputs extends never ? false : true
>

export type PublishedMethodsRemain = None<Gone<PublishedInputs, OpenSendInputs>>

export type PublishedInputsStillFit = None<Unfit<PublishedInputs, OpenSendInputs>>

export type CurrentOutputsFitThePublished = None<
  Unfit<Widened<OpenSendOutputs>, Widened<PublishedOutputs>>
>
