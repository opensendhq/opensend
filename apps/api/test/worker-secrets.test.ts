import { describe, expect, test } from 'bun:test'

import { WORKER_SECRETS, WORKER_SECRET_FATES } from '#api/constants/worker-secrets'
import { workerSecretPlan } from '#api/lib/dashboard/worker-secrets'

const HOSTED = {
  AUTH_SECRET: 'a-secret',
  API_URL: 'https://api.example.com',
  APP_URL: 'https://example.com',
  COOKIE_DOMAIN: 'example.com',
}

describe('the values the Worker is sent', () => {
  test('names every required value that is empty and sends nothing in its place', () => {
    const plan = workerSecretPlan({ AUTH_SECRET: 'a-secret', API_URL: '' })

    expect(plan.missing).toEqual(['API_URL', 'APP_URL', 'COOKIE_DOMAIN'])
    expect(plan.values).toEqual({ AUTH_SECRET: 'a-secret' })
  })

  test('sends an optional value only while it is set', () => {
    const plan = workerSecretPlan({ ...HOSTED, NEXTMAIL_API_KEY: 'key', MAIL_FROM: '' })

    expect(plan.missing).toEqual([])
    expect(plan.values).toEqual({ ...HOSTED, NEXTMAIL_API_KEY: 'key' })
    expect(plan.empty).toContain('MAIL_FROM')
    expect(plan.empty).not.toContain('NEXTMAIL_API_KEY')
  })

  test('never sends the switches of a developer machine or of a self-hosted server', () => {
    const everything = Object.fromEntries(Object.keys(WORKER_SECRETS).map((name) => [name, 'on']))
    const plan = workerSecretPlan(everything)
    const kept = Object.entries(WORKER_SECRETS)
      .filter(([, fate]) => fate === WORKER_SECRET_FATES.NEVER)
      .map(([name]) => name)

    expect(kept).toEqual([
      'AUTH_DEV_CODES',
      'DASHBOARD_DEMO',
      'SELF_HOSTED',
      'AUTH_PASSWORDS',
      'AUTH_SIGN_UPS',
      'PLAN_LIMITS',
    ])
    for (const name of kept) expect(plan.values[name]).toBeUndefined()
  })

  test('sends nothing the table does not list', () => {
    const plan = workerSecretPlan({ ...HOSTED, HOME: 'a-folder', ENVLESS_TOKEN: 'a-token' })

    expect(plan.values).toEqual(HOSTED)
  })
})
