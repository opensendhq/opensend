import { beforeEach, describe, expect, spyOn, test } from 'bun:test'
import {
  ADMIN_TEST_ADA,
  ADMIN_TEST_API,
  ADMIN_TEST_BAD_ADDRESSES,
  ADMIN_TEST_CODE,
  ADMIN_TEST_CONTENT_TYPE,
  ADMIN_TEST_ENV,
  ADMIN_TEST_JSON,
  ADMIN_TEST_RAW_MESSAGE,
  ADMIN_TEST_TYPED_ADDRESS,
  ADMIN_TEST_UNKNOWN_KEY,
} from '@/constants/admin-tests'
import type { AdminTestCall } from '@/types/interfaces/admin-tests'
import { ADMIN_ERROR_DETAILS } from '@repo/api/constants/admin'
import { ADMIN_API_PATHS } from '@repo/api/constants/admin-api-paths'
import { ADMIN_ACCESS, ADMIN_ERROR_CODES } from '@repo/api/constants/admin-contract'
import type { AdminErrorCode } from '@repo/api/types/types/admin-contract'
import { m } from '@repo/messages/paraglide/messages'

process.env[ADMIN_TEST_ENV] = ADMIN_TEST_API

const { adminSessionOf, adminSignInOptionsOf } = await import('@/lib/admin-session')
const { adminCodeAsked, adminCodeEntered, adminSignedOut } = await import('@/lib/admin-sign-in')
const { AdminOutOfReach } = await import('@/lib/admin-out-of-reach')
const { ADMIN_KEYED_MESSAGES, ADMIN_SIGNED_OUT_STATE } = await import('@/constants/admin')

const fetchMock = spyOn(globalThis, 'fetch')
const routes = new Map<string, () => Response>()
const calls: AdminTestCall[] = []

const keyOf = (method: string, path: string): string => `${method} ${path}`

const reply = (
  method: string,
  path: string,
  status: number,
  body: unknown,
  mark: string = ADMIN_ACCESS.PASSED_VALUE,
) =>
  routes.set(keyOf(method, path), () =>
    Response.json(body, { status, headers: { [ADMIN_ACCESS.MARK_HEADER]: mark } }),
  )

const refusal = (code: AdminErrorCode, messageKey: string = ADMIN_ERROR_DETAILS[code].messageKey) => ({
  error: {
    type: ADMIN_ERROR_DETAILS[code].type,
    code,
    message: ADMIN_TEST_RAW_MESSAGE,
    messageKey,
    requestId: 'req_test',
  },
})

const refuse = (method: string, path: string, code: AdminErrorCode) =>
  reply(method, path, ADMIN_ERROR_DETAILS[code].status, refusal(code))

const callsTo = (path: string): AdminTestCall[] => calls.filter((call) => call.url.pathname === path)

beforeEach(() => {
  routes.clear()
  calls.length = 0
  fetchMock.mockReset()
  fetchMock.mockImplementation((async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = new URL(String(input))
    const method = init.method ?? 'GET'
    const text = typeof init.body === 'string' ? init.body : null
    calls.push({
      url,
      method,
      headers: new Headers(init.headers),
      credentials: init.credentials,
      body: text === null ? null : JSON.parse(text),
    })
    const answer = routes.get(keyOf(method, url.pathname))
    return answer ? answer() : new Response(null, { status: 599 })
  }) as never)
})

describe('the session read on load', () => {
  test('a session is the admin it names, read from the configured API with the cookie', async () => {
    reply('GET', ADMIN_API_PATHS.SESSION, 200, ADMIN_TEST_ADA)
    expect(await adminSessionOf()).toEqual({ admin: ADMIN_TEST_ADA })
    const [call] = calls
    expect(call?.url.origin).toBe(ADMIN_TEST_API)
    expect(call?.credentials).toBe('include')
    expect(call?.headers.get(ADMIN_ACCESS.REQUESTED_WITH_HEADER)).toBe(ADMIN_ACCESS.REQUESTED_WITH_VALUE)
  })

  test('a 401 admin_signed_out is no session, which sends the page to sign-in', async () => {
    refuse('GET', ADMIN_API_PATHS.SESSION, ADMIN_ERROR_CODES.ADMIN_SIGNED_OUT)
    expect(await adminSessionOf()).toEqual(ADMIN_SIGNED_OUT_STATE)
  })

  test('any other refusal is out of reach, with the text of its key and never the raw text', async () => {
    for (const code of [ADMIN_ERROR_CODES.ADMIN_FAILED, ADMIN_ERROR_CODES.ADMIN_UNAVAILABLE]) {
      refuse('GET', ADMIN_API_PATHS.SESSION, code)
      const failed = await adminSessionOf().catch((error: unknown) => error)
      expect(failed).toBeInstanceOf(AdminOutOfReach)
      expect(failed instanceof Error ? failed.message : '').toBe(
        ADMIN_KEYED_MESSAGES[ADMIN_ERROR_DETAILS[code].messageKey]?.() ?? '',
      )
    }
  })

  test('a passed answer that is not one of the API refusals is out of reach', async () => {
    reply('GET', ADMIN_API_PATHS.SESSION, 500, { nothing: true })
    const failed = await adminSessionOf().catch((error: unknown) => error)
    expect(failed).toBeInstanceOf(AdminOutOfReach)
    expect(failed instanceof Error ? failed.message : '').toBe(m['admin.reach.unexpected']())
  })

  test('a key the panel does not know shows the general failure text, not the server words', async () => {
    reply('GET', ADMIN_API_PATHS.SESSION, 500, refusal(ADMIN_ERROR_CODES.ADMIN_FAILED, ADMIN_TEST_UNKNOWN_KEY))
    const failed = await adminSessionOf().catch((error: unknown) => error)
    expect(failed instanceof Error ? failed.message : '').toBe(m['errors.admin.failed']())
  })

  test('the sign-in options come from the API, and a refusal there is out of reach', async () => {
    reply('GET', ADMIN_API_PATHS.SIGN_IN_OPTIONS, 200, { signIn: true, devCodes: false })
    expect(await adminSignInOptionsOf()).toEqual({ signIn: true, devCodes: false })
    refuse('GET', ADMIN_API_PATHS.SIGN_IN_OPTIONS, ADMIN_ERROR_CODES.ADMIN_FAILED)
    expect(await adminSignInOptionsOf().catch((error: unknown) => error)).toBeInstanceOf(AdminOutOfReach)
  })
})

describe('asking for a code', () => {
  test('an address that is not one asks for nothing', async () => {
    for (const address of ADMIN_TEST_BAD_ADDRESSES) {
      expect(await adminCodeAsked(address, true)).toEqual({
        problem: m['admin.signIn.badEmail'](),
        localCode: null,
      })
    }
    expect(calls).toEqual([])
  })

  test('the address is sent trimmed and in lowercase, as JSON, and no local code is read when none is offered', async () => {
    reply('POST', ADMIN_API_PATHS.AUTH_SEND_CODE, 200, { success: true })
    expect(await adminCodeAsked(ADMIN_TEST_TYPED_ADDRESS, false)).toEqual({ problem: null, localCode: null })
    const [call] = calls
    expect(call?.method).toBe('POST')
    expect(call?.body).toEqual({ email: ADMIN_TEST_ADA.email })
    expect(call?.headers.get(ADMIN_TEST_CONTENT_TYPE)).toBe(ADMIN_TEST_JSON)
    expect(call?.headers.get(ADMIN_ACCESS.REQUESTED_WITH_HEADER)).toBe(ADMIN_ACCESS.REQUESTED_WITH_VALUE)
    expect(callsTo(ADMIN_API_PATHS.SIGN_IN_DEV_CODE)).toEqual([])
  })

  test('with local codes on, the code is read back for that address right after', async () => {
    reply('POST', ADMIN_API_PATHS.AUTH_SEND_CODE, 200, { success: true })
    reply('GET', ADMIN_API_PATHS.SIGN_IN_DEV_CODE, 200, { code: ADMIN_TEST_CODE })
    expect(await adminCodeAsked(ADMIN_TEST_TYPED_ADDRESS, true)).toEqual({
      problem: null,
      localCode: ADMIN_TEST_CODE,
    })
    const [read] = callsTo(ADMIN_API_PATHS.SIGN_IN_DEV_CODE)
    expect(read?.url.searchParams.get('email')).toBe(ADMIN_TEST_ADA.email)
  })

  test('no local code for the address is no code, not a failure', async () => {
    reply('POST', ADMIN_API_PATHS.AUTH_SEND_CODE, 200, { success: true })
    reply('GET', ADMIN_API_PATHS.SIGN_IN_DEV_CODE, 404, { code: null })
    expect(await adminCodeAsked(ADMIN_TEST_ADA.email, true)).toEqual({ problem: null, localCode: null })
  })

  test('a refusal is shown by the text of its key', async () => {
    for (const code of [
      ADMIN_ERROR_CODES.ADMIN_TOO_MANY_ATTEMPTS,
      ADMIN_ERROR_CODES.ADMIN_MAIL_OFF,
      ADMIN_ERROR_CODES.ADMIN_BAD_REQUEST,
    ]) {
      refuse('POST', ADMIN_API_PATHS.AUTH_SEND_CODE, code)
      const asked = await adminCodeAsked(ADMIN_TEST_ADA.email, true)
      expect(asked.problem).toBe(ADMIN_KEYED_MESSAGES[ADMIN_ERROR_DETAILS[code].messageKey]?.() ?? '')
      expect(asked.problem).not.toContain(ADMIN_TEST_RAW_MESSAGE)
      expect(asked.localCode).toBeNull()
    }
    expect(callsTo(ADMIN_API_PATHS.SIGN_IN_DEV_CODE)).toEqual([])
  })

  test('the Worker refusing the request is out of reach, not a problem with the address', async () => {
    reply(
      'POST',
      ADMIN_API_PATHS.AUTH_SEND_CODE,
      403,
      refusal(ADMIN_ERROR_CODES.ADMIN_ACCESS_REQUIRED),
      ADMIN_ACCESS.REFUSED_VALUE,
    )
    const failed = await adminCodeAsked(ADMIN_TEST_ADA.email, false).catch((error: unknown) => error)
    expect(failed).toBeInstanceOf(AdminOutOfReach)
    expect(failed instanceof Error ? failed.message : '').toBe(m['errors.admin.accessRequired']())
  })
})

describe('entering the code', () => {
  test('a right code is the admin, and the address goes trimmed and in lowercase', async () => {
    reply('POST', ADMIN_API_PATHS.AUTH_SIGN_IN_CODE, 200, ADMIN_TEST_ADA)
    expect(await adminCodeEntered(ADMIN_TEST_TYPED_ADDRESS, ADMIN_TEST_CODE)).toEqual({
      admin: ADMIN_TEST_ADA,
      problem: null,
    })
    expect(calls[0]?.body).toEqual({ email: ADMIN_TEST_ADA.email, otp: ADMIN_TEST_CODE })
  })

  test('a wrong code or too many tries is a problem with its own text, and no admin', async () => {
    for (const code of [ADMIN_ERROR_CODES.ADMIN_CODE_REFUSED, ADMIN_ERROR_CODES.ADMIN_TOO_MANY_ATTEMPTS]) {
      refuse('POST', ADMIN_API_PATHS.AUTH_SIGN_IN_CODE, code)
      expect(await adminCodeEntered(ADMIN_TEST_ADA.email, ADMIN_TEST_CODE)).toEqual({
        admin: null,
        problem: ADMIN_KEYED_MESSAGES[ADMIN_ERROR_DETAILS[code].messageKey]?.() ?? '',
      })
    }
  })
})

describe('signing out', () => {
  test('done, or already signed out, both end the session in the panel', async () => {
    reply('POST', ADMIN_API_PATHS.AUTH_SIGN_OUT, 200, { success: true })
    expect(await adminSignedOut()).toBe(true)
    expect(calls[0]?.body).toEqual({})
    refuse('POST', ADMIN_API_PATHS.AUTH_SIGN_OUT, ADMIN_ERROR_CODES.ADMIN_SIGNED_OUT)
    expect(await adminSignedOut()).toBe(true)
  })

  test('a sign-out the API did not take is not done', async () => {
    for (const code of [ADMIN_ERROR_CODES.ADMIN_FAILED, ADMIN_ERROR_CODES.ADMIN_ORIGIN_REFUSED]) {
      refuse('POST', ADMIN_API_PATHS.AUTH_SIGN_OUT, code)
      expect(await adminSignedOut()).toBe(false)
    }
  })
})

describe('the texts the panel shows for a refusal', () => {
  test('every refusal the admin API can send has its text in the panel, under the same key', () => {
    for (const detail of Object.values(ADMIN_ERROR_DETAILS)) {
      expect(typeof ADMIN_KEYED_MESSAGES[detail.messageKey]).toBe('function')
      expect(ADMIN_KEYED_MESSAGES[detail.messageKey]?.()).toBeTruthy()
    }
    expect(Object.keys(ADMIN_KEYED_MESSAGES).toSorted()).toEqual(
      Object.values(ADMIN_ERROR_DETAILS)
        .map((detail) => detail.messageKey)
        .toSorted(),
    )
  })
})
