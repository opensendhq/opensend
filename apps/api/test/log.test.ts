import { afterEach, beforeEach, describe, expect, spyOn, test } from 'bun:test'
import { createLog } from '#api/lib/log'
import { APICallError, InvalidResponseDataError, JSONParseError, TypeValidationError } from 'ai'

const LETTER = 'Dear team, my card number is on page two. Ada'

describe('what the log keeps of a failure', () => {
  const log = createLog('test')
  let error: ReturnType<typeof spyOn>
  let warn: ReturnType<typeof spyOn>

  beforeEach(() => {
    error = spyOn(console, 'error').mockImplementation(() => {})
    warn = spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    error.mockRestore()
    warn.mockRestore()
  })

  const kept = (detail?: Record<string, unknown>) => {
    log.error('job_failed', detail)
    const [tag, event, shown] = error.mock.calls.at(-1) as [string, string, any]
    expect([tag, event]).toEqual(['[test]', 'job_failed'])
    return JSON.parse(JSON.stringify(shown))
  }

  test('an error says its name, its message and where it was thrown', () => {
    const { job, cause } = kept({ job: 'inboxes', cause: new TypeError('D1_ERROR: internal error') })
    expect(job).toBe('inboxes')
    expect([cause.name, cause.message, cause.cause]).toEqual(['TypeError', 'D1_ERROR: internal error', null])
    expect(cause.trace.length).toBeGreaterThan(0)
    expect(cause.trace.length).toBeLessThanOrEqual(5)
    expect(cause.trace[0]).toContain('log.test.ts')
  })

  test('it says what caused it, and a circle of causes ends', () => {
    const inner = new Error('connection lost')
    const outer = new Error('the page was not read', { cause: inner })
    expect(kept({ cause: outer }).cause.cause.message).toBe('connection lost')
    inner.cause = outer
    let depth = 0
    for (let each = kept({ cause: outer }).cause; each; each = each.cause) depth += 1
    expect(depth).toBe(4)
  })

  test('no address and no property of an error is kept, and a long message is cut', () => {
    const refused = Object.assign(new Error('550 <ada@example.com> is not known, nor is ada+list@mail.example.com'), {
      body: LETTER,
      headers: { authorization: 'Bearer secret' },
    })
    const { cause } = kept({ cause: refused })
    expect(cause.message).toBe('550 <(address)> is not known, nor is (address)')
    expect(Object.keys(cause).toSorted()).toEqual(['cause', 'message', 'name', 'trace'])
    expect(kept({ cause: new Error('x'.repeat(5000)) }).cause.message).toHaveLength(300)
    expect(kept({ cause: new Error(`${'x'.repeat(296)} ada@example.com`) }).cause.message).not.toContain('ada')
  })

  test('an error that quotes what it was given says its name alone', () => {
    const quoting = [
      new JSONParseError({ text: LETTER, cause: new Error(LETTER) }),
      new TypeValidationError({ value: { text: LETTER }, cause: null }),
      new InvalidResponseDataError({ data: { text: LETTER } }),
    ]
    for (const each of quoting) {
      expect(each.message).toContain('card number')
      const { cause } = kept({ cause: each })
      expect([cause.name, cause.message]).toEqual([each.name, null])
      expect(JSON.stringify(cause.trace)).not.toContain('card number')
    }
    let broken: unknown
    try {
      JSON.parse(LETTER)
    } catch (cause) {
      broken = cause
    }
    expect(kept({ cause: broken }).cause).toMatchObject({ name: 'SyntaxError', message: null })
  })

  test('a refused call to a model keeps the sentence of the service and nothing that was asked', () => {
    const refused = new APICallError({
      message: 'Rate limit exceeded',
      url: 'https://models.example.com/chat',
      requestBodyValues: { messages: [{ role: 'user', content: LETTER }] },
      statusCode: 429,
      responseBody: LETTER,
    })
    const shown = kept({ id: 'in_1', cause: refused })
    expect([shown.id, shown.cause.name, shown.cause.message]).toEqual(['in_1', 'AI_APICallError', 'Rate limit exceeded'])
    expect(JSON.stringify(shown)).not.toContain('card number')
  })

  test('whatever is no error is written as it is', () => {
    expect(kept()).toEqual({})
    expect(kept({ error: 'gone', count: 3, ids: ['a'] })).toEqual({ error: 'gone', count: 3, ids: ['a'] })
    log.warn('slow', { cause: new Error('late') })
    expect((warn.mock.calls[0] as any[])[2].cause.message).toBe('late')
  })
})
