import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardEnv } from '#api/types/interfaces/dashboard'
import { handleDashboardRequest } from '#api/workers/dashboard'

const worldOf = () => {
  const env: DashboardEnv = { DB: sqliteD1(), DASHBOARD_DEMO: 'on', COOKIE_DOMAIN: 'localhost' }
  const kept: Promise<unknown>[] = []
  const context = {
    waitUntil: (work: Promise<unknown>) => void kept.push(work),
    passThroughOnException: () => undefined,
    props: {},
  } as any
  const ask = (method: string, path: string, body?: unknown) =>
    handleDashboardRequest(
      new Request(`http://localhost${path}`, {
        method,
        headers: body === undefined ? {} : { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      env,
      context,
    )
  return { ask, kept }
}

describe('the entry of the Worker', () => {
  test('finishes a change that was begun, whoever is still listening', async () => {
    const { ask, kept } = worldOf()
    const answering = ask('POST', API_PATHS.DASHBOARD_TOPICS, { name: 'Product news' })
    expect(kept.length).toBe(1)
    const held = (await kept[0]) as Response
    expect(held.status).toBe(200)
    const made = (await (await answering).json()) as any
    expect(made.name).toBe('Product news')
    const removing = ask('DELETE', fillPath(API_PATHS.DASHBOARD_TOPIC, { id: made.id }))
    expect(kept.length).toBeGreaterThan(1)
    expect((await removing).status).toBe(200)
  })

  test('keeps nothing alive for a request that only reads', async () => {
    const { ask, kept } = worldOf()
    const reading = ask('GET', API_PATHS.DASHBOARD_TOPICS)
    expect(kept).toEqual([])
    expect((await reading).status).toBe(200)
  })
})
