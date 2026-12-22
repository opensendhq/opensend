import { expect } from 'bun:test'
import { DASHBOARD_WEBHOOK_SIGNATURE_HEADER } from '#api/constants/dashboard-webhooks'
import type { StackRun } from '#api-test/stacks/types'

export const SUBJECT = 'Your receipt for November'

export const AN_HOUR_MS = 3_600_000

const address = (run: StackRun, path: string): string => `http://127.0.0.1:${run.port}${path}`

export const emailCount = async (run: StackRun): Promise<number> => (await run.ask('/v1/emails')).total

export const newestEmail = async (run: StackRun): Promise<Record<string, any>> => {
  const list = await run.ask('/v1/emails?limit=1')
  return run.ask(`/v1/emails/${list.data[0].id}`)
}

const asked = (run: StackRun, path: string, headers: Record<string, string>): Promise<Response> =>
  fetch(address(run, path), {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: '{}',
  })

export const refuses = async (run: StackRun, status: number, path = '/api/send'): Promise<void> => {
  const before = await emailCount(run)
  expect((await asked(run, path, {})).status).toBe(status)
  expect(await emailCount(run)).toBe(before)
}

export const sends = async (
  run: StackRun,
  path = '/api/send',
  headers: Record<string, string> = {},
): Promise<void> => {
  const before = await emailCount(run)
  const answer = await asked(run, path, headers)
  const text = await answer.text()
  expect({ path, status: answer.status, text }).toEqual({ path, status: answer.ok ? answer.status : 200, text })
  const sent = JSON.parse(text)
  expect(sent.status).toBe('queued')
  expect(await emailCount(run)).toBe(before + 1)
  const email = await run.ask(`/v1/emails/${sent.id}`)
  expect({ subject: email.subject, to: [email.to].flat() }).toEqual({
    subject: SUBJECT,
    to: ['ada@example.com'],
  })
}

const post = async (run: StackRun, path: string, body: string, signature: string | null) => {
  const answer = await fetch(address(run, path), {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(signature ? { [DASHBOARD_WEBHOOK_SIGNATURE_HEADER]: signature } : {}),
    },
    body,
  })
  return { status: answer.status, text: await answer.text() }
}

export const verifies = async (run: StackRun, path = '/api/webhooks/email'): Promise<void> => {
  const good = await post(run, path, run.body, await run.sign(run.body))
  expect(good.status, `a signed delivery: ${good.text}`).toBe(200)
  expect(good.text.replaceAll('"', '')).toBe('ok')
  const changed = await post(run, path, run.body.replace('email', 'emaiI'), await run.sign(run.body))
  expect(changed.status, `a changed delivery: ${changed.text.slice(0, 300)}`).toBe(400)
  const stale = await post(run, path, run.body, await run.sign(run.body, Date.now() - AN_HOUR_MS))
  expect(stale.status, `a delivery signed an hour ago: ${stale.text.slice(0, 300)}`).toBe(400)
  const bare = await post(run, path, run.body, null)
  expect(bare.status, `a delivery with no signature: ${bare.text.slice(0, 300)}`).toBe(400)
}

export const both = async (run: StackRun): Promise<void> => {
  await sends(run)
  await verifies(run)
}
