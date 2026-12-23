import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_DAY_MS } from '#api/constants/dashboard'
import { fillPath } from '#api/constants/paths'
import { dashboardAuthFor } from '#api/lib/dashboard/auth'
import { instanceUserCount, makeInstanceOwner } from '#api/lib/dashboard/instance'
import { dashboardPlatformFor, dashboardPortsFor } from '#api/lib/dashboard/ports'
import { dashboardStoreFor } from '#api/lib/dashboard/store'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { joinedInvitations } from '#api/testing/invitations'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardEnv } from '#api/types/interfaces/dashboard'

const APP = 'http://localhost:1111'
const API = 'http://localhost:2222'
const OWNER = 'owner@example.com'
const INVITED = 'linus@example.com'
const PASSWORD = 'Correct-horse-9'
const BASE: DashboardEnv = {
  AUTH_SECRET: 'a-secret-that-is-long-enough-for-tests-0123456789',
  APP_URL: APP,
  API_URL: API,
  AUTH_DEV_CODES: 'on',
  AUTH_PASSWORDS: 'on',
  SELF_HOSTED: 'on',
}

const worldOf = (signUps: string) => {
  const env: DashboardEnv = { ...BASE, DB: sqliteD1(), AUTH_SIGN_UPS: signUps }
  const app = dashboardGroupApp({
    store: dashboardStoreFor,
    ports: dashboardPortsFor,
    auth: dashboardAuthFor,
    platform: dashboardPlatformFor,
  })
  let browsers = 0

  const browser = () => {
    browsers += 1
    const from = `203.0.113.${browsers}`
    const jar = new Map<string, string>()
    const call = async (method: string, path: string, body?: unknown) => {
      const answer = await app.fetch(
        new Request(`${API}${path}`, {
          method,
          redirect: 'manual',
          headers: {
            origin: APP,
            'cf-connecting-ip': from,
            ...(body === undefined ? {} : { 'content-type': 'application/json' }),
            ...(jar.size ? { cookie: [...jar].map(([name, value]) => `${name}=${value}`).join('; ') } : {}),
          },
          body: body === undefined ? undefined : JSON.stringify(body),
        }),
        env,
      )
      for (const cookie of answer.headers.getSetCookie()) {
        const [pair = ''] = cookie.split(';')
        const at = pair.indexOf('=')
        const name = pair.slice(0, at)
        const value = pair.slice(at + 1)
        if (!value || /max-age=0/i.test(cookie)) jar.delete(name)
        else jar.set(name, value)
      }
      const text = await answer.text()
      let parsed: any = null
      try {
        parsed = text ? JSON.parse(text) : null
      } catch {
        parsed = text
      }
      return { status: answer.status, body: parsed }
    }
    const askCode = (email: string) =>
      call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email, type: 'sign-in' })
    const codeShown = async (email: string): Promise<string | null> => {
      expect(await askCode(email)).toEqual({ status: 200, body: { success: true } })
      const place = `${API_PATHS.DASHBOARD_SIGN_IN_DEV_CODE}?email=${encodeURIComponent(email)}`
      return (await call('GET', place)).body.code
    }
    const withCode = async (email: string) =>
      call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, { email, otp: await codeShown(email) })
    const withPassword = (email: string, password: string) =>
      call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_PASSWORD, { email, password })
    return { call, codeShown, withCode, withPassword }
  }

  const invitedBy = async () => {
    expect((await makeInstanceOwner(env, { email: OWNER, password: PASSWORD })).done).toBe(true)
    const owner = browser()
    expect((await owner.withPassword(OWNER, PASSWORD)).status).toBe(200)
    const home = await owner.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    const invited = await owner.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: INVITED })
    expect(invited.status).toBe(200)
    return { owner, workspaceId: home.body.id as string, memberId: invited.body.id as string }
  }

  const aged = async (workspaceId: string, memberId: string, days: number) => {
    const store = dashboardStoreFor(env)
    const row = await store.get('members', workspaceId, memberId)
    await store.put('members', { ...row!, invitedAt: Date.now() - days * DASHBOARD_DAY_MS })
  }

  return { env, browser, invitedBy, aged }
}

describe('an invitation that is seven days old', () => {
  test('no longer lets its address into a server that is closed to new accounts', async () => {
    const { env, browser, invitedBy, aged } = worldOf('closed')
    const { workspaceId, memberId } = await invitedBy()
    await aged(workspaceId, memberId, 8)
    expect(await browser().codeShown(INVITED)).toBeNull()
    expect(await instanceUserCount(env)).toBe(1)
    await aged(workspaceId, memberId, 6)
    expect((await browser().withCode(INVITED)).status).toBe(200)
    expect(await instanceUserCount(env)).toBe(2)
  })

  test('no longer lets someone who signs in join the workspace, until it is sent again', async () => {
    const { browser, invitedBy, aged } = worldOf('open')
    const { owner, workspaceId, memberId } = await invitedBy()
    await aged(workspaceId, memberId, 8)

    const linus = browser()
    expect((await linus.withCode(INVITED)).status).toBe(200)
    const own = await linus.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
    expect(own.status).toBe(200)
    expect(own.body.id).not.toBe(workspaceId)
    const late = fillPath(API_PATHS.DASHBOARD_ACCOUNT_INVITATION_JOIN, { id: memberId })
    const tried = await linus.call('POST', late)
    expect([tried.status, tried.body.error.code]).toEqual([404, 'invitation_gone'])
    const waiting = await owner.call('GET', API_PATHS.DASHBOARD_MEMBERS)
    expect(waiting.body.data.map((member: any) => member.status).sort()).toEqual(['active', 'invited'])

    const member = fillPath(API_PATHS.DASHBOARD_MEMBER, { id: memberId })
    expect((await owner.call('PATCH', member, { resend: true })).status).toBe(200)
    const again = browser()
    expect((await again.withCode(INVITED)).status).toBe(200)
    expect(await joinedInvitations(again.call)).toEqual([200])
    const joined = await owner.call('GET', API_PATHS.DASHBOARD_MEMBERS)
    expect(joined.body.data.map((entry: any) => entry.status)).toEqual(['active', 'active'])
  })
})
