import { describe, expect, test } from 'bun:test'
import { EMAIL_ADDRESS_SHAPE } from '#api/constants/email-address'
import { z } from 'zod'

const SAMPLES = [
  'ada@example.test',
  'First.Last@sub.example.co.uk',
  'a+b@x.io',
  "o'brien@example.ie",
  'user@xn--bcher-kva.ch',
  'bfzli@hotmail.co/',
  'ada@',
  'ada@example',
  'a b@example.test',
  '.ada@example.test',
  'ada..lovelace@example.test',
  'ada@example.test.',
  'ada@-example.test',
  'ada@@example.test',
  '',
]

describe('an email address', () => {
  test('is one exactly when the schemas of the API say so, so a form never lets through what the API refuses', () => {
    for (const sample of SAMPLES) {
      expect([sample, EMAIL_ADDRESS_SHAPE.test(sample)]).toEqual([
        sample,
        z.string().email().safeParse(sample).success,
      ])
    }
  })
})
