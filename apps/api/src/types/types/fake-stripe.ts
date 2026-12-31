import type { FakeStripeAsk } from '#api/types/interfaces/fake-stripe'

export type FakeStripeForm = { [name: string]: FakeStripeValue }

export type FakeStripeValue = string | FakeStripeValue[] | FakeStripeForm | undefined

export type FakeStripeAnswer = (ask: FakeStripeAsk) => object

export type FakeStripeRoute = [string, string, FakeStripeAnswer]
