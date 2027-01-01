import { setSystemTime } from 'bun:test'
import type { DashboardStore } from '#api/types/interfaces/dashboard'

export const WRITES = new Set(['adjust', 'adjustWhere', 'amend', 'insert', 'insertMany', 'put', 'putMany', 'remove', 'removeMany', 'replace'])

export interface Break {
  at: number
  long: number
  isLost: boolean
  isArmed: boolean
  calls: string[]
}

export const breaking = (state: Break) => (store: DashboardStore): DashboardStore =>
  new Proxy(store, {
    get: (target, name) => {
      const value: unknown = Reflect.get(target, name)
      if (typeof value !== 'function') return value
      return async (...asked: unknown[]) => {
        if (!state.isArmed) return value.apply(target, asked)
        const place = state.calls.push(String(name))
        if (place < state.at || place >= state.at + state.long) return value.apply(target, asked)
        if (state.isLost && WRITES.has(String(name))) await value.apply(target, asked)
        throw new Error('D1_ERROR: Network connection lost.')
      }
    },
  })

export const randomOf = (seed: number) => {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    const mixed = Math.imul(state ^ (state >>> 15), 1 | state)
    const spread = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((spread ^ (spread >>> 14)) >>> 0) / 2 ** 32
  }
}

export const turnsOf = (seed: number) => {
  const random = randomOf(seed)
  const waiting: (() => void)[] = []
  const state = { isOn: false }
  const turn = (): Promise<void> => (state.isOn ? new Promise((goes) => waiting.push(goes)) : Promise.resolve())
  const taken = (store: DashboardStore): DashboardStore =>
    new Proxy(store, {
      get: (target, name) => {
        const value: unknown = Reflect.get(target, name)
        if (typeof value !== 'function') return value
        return async (...asked: unknown[]) => {
          await turn()
          const answer = await value.apply(target, asked)
          await turn()
          return answer
        }
      },
    })
  const fetched = () => {
    const inner = globalThis.fetch
    globalThis.fetch = Object.assign(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const request = new Request(input, init)
        await turn()
        const answer = await inner(request)
        await turn()
        return answer
      },
      { preconnect: () => undefined },
    )
  }
  const together = async <Answer>(works: (() => Promise<Answer>)[]): Promise<Answer[]> => {
    state.isOn = true
    const left = { count: works.length }
    const answers = Promise.all(works.map((work) => work().finally(() => (left.count -= 1))))
    while (left.count > 0) {
      await new Promise((goes) => setImmediate(goes))
      const [next] = waiting.splice(Math.floor(random() * waiting.length), 1)
      if (!next) continue
      setSystemTime(Date.now() + Math.floor(random() * 40))
      next()
    }
    state.isOn = false
    return answers
  }
  return { fetched, random, taken, together }
}
