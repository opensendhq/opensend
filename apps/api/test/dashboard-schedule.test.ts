import { describe, expect, test } from 'bun:test'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardEnv } from '#api/types/interfaces/dashboard'
import { valuesOf } from '#api/constants/sets'
import { handleDashboardSchedule } from '#api/workers/dashboard'

const COLLECTIONS = new Set<unknown>(valuesOf(DASHBOARD_COLLECTIONS))

const worldOf = (broken: string[] = []) => {
  const db = sqliteD1()
  const claimed: string[] = []
  const watched = new Proxy(db, {
    get: (target, name) => {
      const held = Reflect.get(target, name)
      if (name !== 'prepare') return typeof held === 'function' ? held.bind(target) : held
      return (sql: string) => {
        const statement = target.prepare(sql)
        const bind = statement.bind.bind(statement)
        statement.bind = (...values) => {
          const claims = sql.startsWith('UPDATE') && sql.includes('ORDER BY')
          const collection = claims ? values.find((value) => COLLECTIONS.has(value)) : undefined
          if (typeof collection === 'string') {
            claimed.push(collection)
            if (broken.includes(collection)) throw new Error(`no ${collection} today`)
          }
          return bind(...values)
        }
        return statement
      }
    },
  })
  const env: DashboardEnv = { DB: watched, COOKIE_DOMAIN: 'localhost' }
  return { store: d1DashboardStore(db), claimed, run: () => handleDashboardSchedule({}, env) }
}

describe('the schedule of every minute', () => {
  test('comes to the broadcasts last, so that a long one keeps nothing else waiting', async () => {
    const { claimed, run } = worldOf()
    await run()
    expect(claimed.length).toBeGreaterThan(5)
    expect(claimed.at(-1)).toBe('broadcasts')
    expect(claimed.filter((collection) => collection === 'broadcasts')).toHaveLength(1)
    expect(claimed.indexOf('held_emails')).toBeLessThan(claimed.indexOf('automation_runs'))
  })

  test('a job that fails keeps none of the later ones from running, and the failure is still reported', async () => {
    const whole = worldOf()
    await whole.run()
    const { store, claimed, run } = worldOf(['held_emails', 'automation_runs'])
    await store.put('throttles', { id: 'old', workspaceId: 'ws_a', createdAt: 1, updatedAt: 1, count: 1 })
    await expect(run()).rejects.toThrow('no held_emails today')
    expect(new Set(claimed)).toEqual(new Set(whole.claimed))
    expect(claimed.at(-1)).toBe('broadcasts')
    expect(await store.get('throttles', 'ws_a', 'old')).toBeNull()
  })
})
