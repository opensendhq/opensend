import { describe, expect, test } from 'bun:test'
import { z } from 'zod'

import { inputProblemOf } from '#api/lib/input-problems'

const problemsOf = (schema: z.ZodType, value: unknown) => {
  const parsed = schema.safeParse(value)
  if (parsed.success) throw new Error('expected the value to be refused')
  return parsed.error.issues.map((issue) => inputProblemOf(issue))
}

const choice = z.object({ kind: z.nativeEnum({ A: 'alpha', B: 'beta' }) })

describe('input problems', () => {
  test('a missing choice is named as missing and lists the choices', () => {
    expect(problemsOf(choice, {})).toEqual([
      { field: 'kind', message: 'kind is missing. It takes one of: alpha, beta.' },
    ])
  })

  test('a choice it does not know lists the choices', () => {
    expect(problemsOf(choice, { kind: 'gamma' })).toEqual([
      { field: 'kind', message: 'kind has to be one of: alpha, beta.' },
    ])
  })

  test('a missing value of another kind says what it takes', () => {
    expect(problemsOf(z.object({ name: z.string(), on: z.boolean() }), {})).toEqual([
      { field: 'name', message: 'name is missing. It takes text.' },
      { field: 'on', message: 'on is missing. It takes true or false.' },
    ])
  })
})
