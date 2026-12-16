import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'

const SECURE = 'https://api.example.com'
const PLAIN = 'http://localhost:2222'

const appOf = () => {
  const store = memoryDashboardStore()
  return dashboardGroupApp({
    store: () => store,
    ports: () => dashboardPorts(),
    auth: () => null,
    platform: () => null,
  })
}

const ask = (origin: string, path: string) => appOf().fetch(new Request(`${origin}${path}`), {})

describe('the security headers of every answer', () => {
  test('an answer over HTTPS tells the browser to keep to HTTPS and never to guess its type', async () => {
    const answer = await ask(SECURE, API_PATHS.DASHBOARD_HEALTH)
    expect(answer.status).toBe(200)
    expect(answer.headers.get('strict-transport-security')).toBe('max-age=31536000')
    expect(answer.headers.get('x-content-type-options')).toBe('nosniff')
    expect(answer.headers.get('content-security-policy')).toBeNull()
  })

  test('an answer over plain HTTP, as behind the proxy of a server of its own, sends no HSTS', async () => {
    const answer = await ask(PLAIN, API_PATHS.DASHBOARD_HEALTH)
    expect(answer.headers.get('strict-transport-security')).toBeNull()
    expect(answer.headers.get('x-content-type-options')).toBe('nosniff')
  })

  test('a page of HTML, such as the unsubscribe page, cannot be framed by another site', async () => {
    const answer = await ask(SECURE, fillPath(API_PATHS.DASHBOARD_UNSUBSCRIBE, { token: 'unknown' }))
    expect(answer.status).toBe(404)
    expect(answer.headers.get('content-type')).toContain('text/html')
    expect(answer.headers.get('content-security-policy')).toBe("frame-ancestors 'none'")
    expect(answer.headers.get('x-content-type-options')).toBe('nosniff')
  })
})
