import { FAKE_STRIPE_BRACKETS, FAKE_STRIPE_INDEX } from '#api/constants/fake-stripe'
import type { FakeStripeForm, FakeStripeValue } from '#api/types/types/fake-stripe'

const listed = (value: FakeStripeValue): FakeStripeValue => {
  if (typeof value !== 'object' || Array.isArray(value)) return value
  const names = Object.keys(value)
  const entries = Object.fromEntries(names.map((name) => [name, listed(value[name])]))
  return names.length > 0 && names.every((name) => FAKE_STRIPE_INDEX.test(name))
    ? names.toSorted((one, other) => Number(one) - Number(other)).map((name) => entries[name])
    : entries
}

export const fakeStripeForm = (params: URLSearchParams): FakeStripeForm => {
  const form: FakeStripeForm = {}
  for (const [key, value] of params) {
    const path = key.split(FAKE_STRIPE_BRACKETS).filter(Boolean)
    let node = form
    for (const name of path.slice(0, -1)) {
      const held = node[name]
      const inner = typeof held === 'object' && !Array.isArray(held) ? held : {}
      node[name] = inner
      node = inner
    }
    node[path.at(-1) ?? key] = value
  }
  return Object.fromEntries(Object.entries(form).map(([name, value]) => [name, listed(value)]))
}

export const formText = (value: FakeStripeValue): string =>
  typeof value === 'string' ? value : ''

export const formTexts = (value: FakeStripeValue): string[] =>
  Array.isArray(value) ? value.map(formText) : []

export const formNode = (value: FakeStripeValue): FakeStripeForm =>
  typeof value === 'object' && !Array.isArray(value) ? value : {}

export const formNodes = (value: FakeStripeValue): FakeStripeForm[] =>
  Array.isArray(value) ? value.map(formNode) : []

export const formWords = (value: FakeStripeValue): Record<string, string> =>
  Object.fromEntries(
    Object.entries(formNode(value)).map(([name, entry]) => [name, formText(entry)]),
  )
