import { describe, expect, test } from 'bun:test'
import { sendTraceFits, sendTraceOf, serviceSends } from '#api/lib/dashboard/service-sends'
import { deferredWith, doubtfulWith, refusedWith, takenWith, unreachedWith, waitingWith } from '#api/lib/dashboard/transport-result'
import type { DashboardTransportResult } from '#api/types/interfaces/dashboard'
import type { DashboardSendAsked } from '#api/types/interfaces/dashboard-service-link'

const SECOND = 1_000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const NOBODY = 'Nobody answered.'
const UNSURE = 'The sending service did not answer, so it is not certain that it took this email.'
const TRACE = { from: 'hello@acme.test', recipients: ['ada@example.com'], subject: 'Hi' }

const memoryOf = () => {
  const clock = { now: 1_000_000 }
  const state = { there: true, probes: 0, reported: async (): Promise<void> => {} }
  const sends = serviceSends({
    now: () => clock.now,
    wait: async () => state.reported(),
    probe: async () => {
      state.probes += 1
      return state.there
    },
  })
  const tried: string[] = []
  const once = (id: string, answer: DashboardTransportResult | (() => Promise<DashboardTransportResult>), asked: Partial<DashboardSendAsked> = {}) =>
    sends.once({ id, place: 'here', asked: false, heard: true, trace: TRACE, ...asked }, async () => {
      tried.push(id)
      return typeof answer === 'function' ? answer() : answer
    })
  return { clock, once, sends, state, tried }
}

describe('the memory of what a service was given', () => {
  test('hands an email over once and answers for it from then on', async () => {
    const { clock, once, sends, tried } = memoryOf()
    const queued: DashboardTransportResult = { ...takenWith('<1@acme.test>'), status: 'queued' }
    expect(await once('one', queued)).toEqual(queued)
    expect(await once('one', refusedWith('no'))).toEqual(queued)
    clock.now += 8 * MINUTE
    expect(sends.of('one')).toEqual({ ...queued, status: 'sent' })
    expect(tried).toEqual(['one'])
    expect(sends.of('other')).toBeNull()
  })

  test('still answers for an email after thousands of others', async () => {
    const { once, sends } = memoryOf()
    await once('one', doubtfulWith(NOBODY))
    sends.told('one', '<1@acme.test>', 1)
    for (let other = 0; other < 9_000; other += 1) await once(`other-${other}`, takenWith(`<${other}@acme.test>`))
    expect(sends.of('one')).toMatchObject({ accepted: true, providerId: '<1@acme.test>' })
  })

  test('hands an email over again at once when it was refused or was never sent', async () => {
    const { once, tried } = memoryOf()
    expect(await once('one', refusedWith('no'))).toEqual(refusedWith('no'))
    expect(await once('one', waitingWith('full'))).toEqual(waitingWith('full'))
    expect(await once('one', unreachedWith(NOBODY))).toEqual(unreachedWith(NOBODY))
    expect((await once('one', takenWith('<1@acme.test>'))).accepted).toBe(true)
    expect(tried).toHaveLength(4)
  })

  test('hands one email over once when it is asked for twice at a time', async () => {
    const { once, tried } = memoryOf()
    const gate = { open: (): void => {} }
    const opened = new Promise<void>((resolve) => {
      gate.open = resolve
    })
    const first = once('one', async () => {
      await opened
      return takenWith('<1@acme.test>')
    })
    await Bun.sleep(1)
    expect(await once('one', takenWith('<2@acme.test>'))).toMatchObject({ accepted: false, doubtful: true })
    gate.open()
    expect(await first).toMatchObject({ accepted: true, providerId: '<1@acme.test>' })
    expect(await once('one', takenWith('<3@acme.test>'))).toMatchObject({ providerId: '<1@acme.test>' })
    expect(tried).toEqual(['one'])
  })

  test('is not left with an email that broke on the way', async () => {
    const { once } = memoryOf()
    await expect(once('one', () => Promise.reject(new Error('broken')))).rejects.toThrow('broken')
    expect((await once('one', takenWith('<1@acme.test>'))).accepted).toBe(true)
  })
})

describe('an email nobody answered for', () => {
  test('is taken as sent as soon as its report is in', async () => {
    const { once, sends, state } = memoryOf()
    state.reported = async () => sends.told('one', '<1@acme.test>', 1)
    expect(await once('one', doubtfulWith(NOBODY))).toMatchObject({ accepted: true, providerId: '<1@acme.test>' })
    expect(sends.holderOf('<1@acme.test>')).toBeNull()
  })

  test('is in doubt while its report has not come, rests ten minutes and is given up after three tries', async () => {
    const { clock, once, tried } = memoryOf()
    const at: number[] = []
    const since = clock.now
    const answers: DashboardTransportResult[] = []
    for (let minute = 0; minute < 40; minute += 1) {
      const before = tried.length
      answers.push(await once('one', doubtfulWith(NOBODY)))
      if (tried.length > before) at.push((clock.now - since) / MINUTE)
      if (!answers.at(-1)!.unreachable) break
      clock.now += MINUTE
    }
    expect(at).toEqual([0, 10, 20])
    expect(answers.slice(0, -1).every(({ doubtful, detail }) => doubtful && detail === NOBODY)).toBe(true)
    expect(answers.at(-1)).toEqual(refusedWith(UNSURE))
    expect(answers).toHaveLength(31)
  })

  test('is not tried while the service is away, and rests anew once it is back', async () => {
    const { clock, once, state, tried } = memoryOf()
    state.there = false
    await once('one', doubtfulWith(NOBODY))
    for (let minute = 0; minute < 60; minute += 1) {
      clock.now += MINUTE
      expect(await once('one', takenWith('<1@acme.test>'))).toMatchObject({ doubtful: true })
    }
    expect(tried).toHaveLength(1)
    state.there = true
    for (let minute = 0; minute < 10; minute += 1) {
      clock.now += MINUTE
      expect(await once('one', takenWith('<1@acme.test>'))).toMatchObject({ doubtful: true })
    }
    clock.now += MINUTE
    expect((await once('one', takenWith('<1@acme.test>'))).accepted).toBe(true)
    expect(tried).toHaveLength(2)
  })

  test('is tried at once for somebody who asks for it again, though never while the service is away', async () => {
    const { clock, once, state, tried } = memoryOf()
    const asked = { asked: true }
    expect(await once('one', doubtfulWith(NOBODY), asked)).toMatchObject({ doubtful: true })
    expect(await once('one', doubtfulWith(NOBODY), asked)).toMatchObject({ doubtful: true })
    expect(tried).toHaveLength(2)
    state.there = false
    clock.now += 11 * SECOND
    expect(await once('one', takenWith('<1@acme.test>'), asked)).toMatchObject({ doubtful: true })
    expect(tried).toHaveLength(2)
    state.there = true
    clock.now += 11 * SECOND
    expect((await once('one', takenWith('<1@acme.test>'), asked)).accepted).toBe(true)
  })

  test('keeps its doubt when the next try does not reach the service', async () => {
    const { once } = memoryOf()
    await once('one', doubtfulWith(NOBODY), { asked: true })
    for (const answer of [waitingWith('full'), unreachedWith(NOBODY), deferredWith(NOBODY)]) {
      expect(await once('one', answer, { asked: true })).toEqual({ ...answer, doubtful: true })
    }
    expect(await once('one', refusedWith('no'), { asked: true })).toEqual(refusedWith('no'))
  })

  test('is taken as sent, and says that this is not certain, where no report ever comes', async () => {
    const { once, state } = memoryOf()
    const unheard = { heard: false }
    expect(await once('one', doubtfulWith(NOBODY), unheard)).toMatchObject({ accepted: true, detail: UNSURE })
    expect(await once('two', doubtfulWith(NOBODY), { ...unheard, asked: true })).toMatchObject({ doubtful: true })
    state.there = false
    expect(await once('three', doubtfulWith(NOBODY), unheard)).toMatchObject({ doubtful: true })
  })
})

describe('a service that does not answer', () => {
  test('is left alone for half a minute after three emails it did not answer for', async () => {
    const { clock, once, state, tried } = memoryOf()
    state.there = false
    for (const id of ['one', 'two', 'three', 'four', 'five']) await once(id, doubtfulWith(NOBODY))
    expect(tried).toEqual(['one', 'two', 'three'])
    expect(await once('four', takenWith('<4@acme.test>'))).toEqual(deferredWith(NOBODY))
    expect(await once('five', takenWith('<5@acme.test>'), { asked: true })).toEqual(unreachedWith(NOBODY))
    expect((await once('six', takenWith('<6@acme.test>'), { place: 'elsewhere' })).accepted).toBe(true)
    state.there = true
    clock.now += 11 * SECOND
    expect((await once('five', takenWith('<5@acme.test>'), { asked: true })).accepted).toBe(true)
    expect((await once('four', takenWith('<4@acme.test>'))).accepted).toBe(true)
  })

  test('is asked once whether it is there, however many emails wait for the answer', async () => {
    const { once, state } = memoryOf()
    state.there = false
    await Promise.all(Array.from({ length: 20 }, (_, index) => once(`letter-${index}`, doubtfulWith(NOBODY))))
    expect(state.probes).toBeLessThanOrEqual(2)
  })

  test('does not count as silent when it says why it takes nothing', async () => {
    const { once, tried } = memoryOf()
    for (let index = 0; index < 5; index += 1) await once(`letter-${index}`, waitingWith('full'))
    for (let index = 5; index < 10; index += 1) await once(`letter-${index}`, unreachedWith(NOBODY))
    expect(tried).toHaveLength(10)
  })
})

describe('a clock that is set back', () => {
  test('does not keep an answer of the service for as long as it was set back', async () => {
    const { clock, once, state, tried } = memoryOf()
    clock.now = 10 * HOUR
    state.there = false
    await once('one', doubtfulWith(NOBODY))
    expect((await once('one', takenWith('<1@acme.test>'), { asked: true })).unreachable).toBe(true)
    const { probes } = state
    clock.now -= HOUR
    state.there = true
    expect((await once('one', takenWith('<1@acme.test>'), { asked: true })).accepted).toBe(true)
    expect(state.probes).toBe(probes + 1)
    expect(tried).toEqual(['one', 'one'])
  })

  test('does not leave a service alone for longer than the half minute', async () => {
    const { clock, once, tried } = memoryOf()
    clock.now = 10 * HOUR
    for (const id of ['one', 'two', 'three']) await once(id, doubtfulWith(NOBODY))
    expect((await once('four', takenWith('<4@acme.test>'))).accepted).toBe(false)
    clock.now -= HOUR
    expect((await once('four', takenWith('<4@acme.test>'))).accepted).toBe(true)
    expect(tried).toEqual(['one', 'two', 'three', 'four'])
  })
})

describe('a report without the id of an email', () => {
  test('fits the emails in doubt that were written the same', async () => {
    const { clock, once, sends } = memoryOf()
    const report = { sender: 'hello@acme.test', recipient: 'ada@example.com', subject: 'Hi', at: clock.now }
    await once('one', doubtfulWith(NOBODY))
    await once('taken', takenWith('<9@acme.test>'))
    expect(sends.like(report)).toEqual(['one'])
    expect(sends.like({ ...report, subject: null })).toEqual(['one'])
    expect(sends.like({ ...report, subject: 'Other' })).toEqual([])
    expect(sends.like({ ...report, recipient: 'grace@example.com' })).toEqual([])
    expect(sends.like({ ...report, sender: 'shop@acme.test' })).toEqual([])
    expect(sends.like({ ...report, at: clock.now - 2 * MINUTE })).toEqual([])
    expect(sends.like({ ...report, at: clock.now + 2 * HOUR })).toEqual([])
    await once('two', doubtfulWith(NOBODY))
    expect(sends.like(report)).toEqual(['one', 'two'])
    sends.told('one', '<1@acme.test>', clock.now)
    expect(sends.like(report)).toEqual(['two'])
    expect(sends.holderOf('<1@acme.test>')).toBe('one')
  })

  test('is kept for an email that is still tried, for a day and two hours', async () => {
    const { clock, once, sends } = memoryOf()
    await once('one', doubtfulWith(NOBODY))
    await once('two', doubtfulWith(NOBODY), { asked: true })
    expect([sends.holds('one'), sends.holds('two'), sends.holds('three')]).toEqual([true, false, false])
    clock.now += 26 * HOUR
    expect(sends.holds('one')).toBe(false)
  })

  test('compares addresses without their names and in small letters', () => {
    const trace = sendTraceOf({ from: 'Acme <Hello@Acme.test>', to: ['Ada <ADA@example.com>'], cc: ['bo@example.com'], bcc: ['Cy <cy@example.com>'], subject: 'A\r\n b' })
    expect(trace).toEqual({ from: 'hello@acme.test', recipients: ['ada@example.com', 'bo@example.com', 'cy@example.com'], subject: 'A b' })
    expect(sendTraceFits(trace, { sender: 'hello@acme.test', recipient: 'cy@example.com', subject: 'A b' })).toBe(true)
  })
})
