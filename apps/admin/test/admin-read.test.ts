import { beforeEach, describe, expect, spyOn, test } from 'bun:test'
import {
  ADMIN_TEST_ADA,
  ADMIN_TEST_API,
  ADMIN_TEST_ENV,
  ADMIN_TEST_LIST,
  ADMIN_TEST_ODD_ID,
  ADMIN_TEST_RAW_MESSAGE,
  ADMIN_TEST_SENT_QUERY,
  ADMIN_TEST_USER_ID,
} from '@/constants/admin-tests'
import type { AdminTestCall } from '@/types/interfaces/admin-tests'
import { ADMIN_ERROR_DETAILS } from '@repo/api/constants/admin'
import { ADMIN_API_PATHS } from '@repo/api/constants/admin-api-paths'
import { ADMIN_ACCESS, ADMIN_ERROR_CODES, ADMIN_QUERY } from '@repo/api/constants/admin-contract'
import { fillPath } from '@repo/api/constants/paths'
import type { AdminErrorCode } from '@repo/api/types/types/admin-contract'
import { m } from '@repo/messages/paraglide/messages'
import { type QueryClient, QueryObserver } from '@tanstack/react-query'

process.env[ADMIN_TEST_ENV] = ADMIN_TEST_API

const api = await import('@/lib/admin-api')
const { AdminMissing, AdminSignedOut, adminDataOf } = await import('@/lib/admin-data')
const { AdminOutOfReach } = await import('@/lib/admin-out-of-reach')
const { adminQueryClient } = await import('@/lib/admin-query-client')
const { ADMIN_SESSION_QUERY, ADMIN_SIGNED_OUT_STATE } = await import('@/constants/admin')
const { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE } = await import('@/constants/admin-data')

const fetchMock = spyOn(globalThis, 'fetch')
const routes = new Map<string, () => Response>()
const calls: AdminTestCall[] = []

const reply = (path: string, status: number, body: unknown, mark: string = ADMIN_ACCESS.PASSED_VALUE) =>
  routes.set(path, () => Response.json(body, { status, headers: { [ADMIN_ACCESS.MARK_HEADER]: mark } }))

const refuse = (path: string, code: AdminErrorCode) =>
  reply(path, ADMIN_ERROR_DETAILS[code].status, {
    error: {
      type: ADMIN_ERROR_DETAILS[code].type,
      code,
      message: ADMIN_TEST_RAW_MESSAGE,
      messageKey: ADMIN_ERROR_DETAILS[code].messageKey,
      requestId: 'req_test',
    },
  })

const failure = async (asked: Promise<unknown>): Promise<unknown> => asked.catch((error: unknown) => error)

const textOf = (error: unknown): string => (error instanceof Error ? error.message : '')

beforeEach(() => {
  routes.clear()
  calls.length = 0
  fetchMock.mockReset()
  fetchMock.mockImplementation((async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = new URL(String(input))
    calls.push({
      url,
      method: init.method ?? 'GET',
      headers: new Headers(init.headers),
      credentials: init.credentials,
      body: null,
    })
    const answer = routes.get(url.pathname)
    return answer ? answer() : new Response(null, { status: 599 })
  }) as never)
})

describe('what the panel asks the admin API for', () => {
  test('a list is read with its filters in the address, and what is empty is left out', async () => {
    reply(ADMIN_API_PATHS.USERS, 200, ADMIN_TEST_LIST)
    const body = await adminDataOf(
      api.adminUsersRead({
        [ADMIN_QUERY.SEARCH]: 'ada lovelace',
        [ADMIN_QUERY.METHOD]: '',
        [ADMIN_QUERY.VERIFIED]: undefined,
        [ADMIN_QUERY.LIMIT]: 25,
        [ADMIN_QUERY.OFFSET]: 0,
      }),
    )
    expect<unknown>(body).toEqual(ADMIN_TEST_LIST)
    const [call] = calls
    expect(call?.url.origin).toBe(ADMIN_TEST_API)
    expect(call?.url.pathname).toBe(ADMIN_API_PATHS.USERS)
    expect<unknown>([...(call?.url.searchParams.entries() ?? [])]).toEqual(ADMIN_TEST_SENT_QUERY)
    expect(call?.method).toBe('GET')
    expect(call?.credentials).toBe('include')
    expect(call?.headers.get(ADMIN_ACCESS.REQUESTED_WITH_HEADER)).toBe(ADMIN_ACCESS.REQUESTED_WITH_VALUE)
  })

  test('every read goes to its own path of the API', async () => {
    const asked: [string, () => Promise<unknown>][] = [
      [ADMIN_API_PATHS.OVERVIEW, () => api.adminOverviewRead({})],
      [ADMIN_API_PATHS.USERS, () => api.adminUsersRead({})],
      [fillPath(ADMIN_API_PATHS.USER, { id: ADMIN_TEST_USER_ID }), () => api.adminUserRead(ADMIN_TEST_USER_ID)],
      [
        fillPath(ADMIN_API_PATHS.USER_VISITS, { id: ADMIN_TEST_USER_ID }),
        () => api.adminUserVisitsRead(ADMIN_TEST_USER_ID, {}),
      ],
      [ADMIN_API_PATHS.WORKSPACES, () => api.adminWorkspacesRead({})],
      [
        fillPath(ADMIN_API_PATHS.WORKSPACE, { id: ADMIN_TEST_USER_ID }),
        () => api.adminWorkspaceRead(ADMIN_TEST_USER_ID),
      ],
      [ADMIN_API_PATHS.VISITS, () => api.adminVisitsRead({})],
      [ADMIN_API_PATHS.VISITS_SUMMARY, () => api.adminVisitsSummaryRead({})],
      [ADMIN_API_PATHS.EMAILS, () => api.adminEmailsRead({})],
      [ADMIN_API_PATHS.EMAILS_SUMMARY, () => api.adminEmailsSummaryRead({})],
      [ADMIN_API_PATHS.SYSTEM_MAILS, () => api.adminSystemMailsRead({})],
      [ADMIN_API_PATHS.SYSTEM_MAILS_SUMMARY, () => api.adminSystemMailsSummaryRead({})],
      [ADMIN_API_PATHS.SYSTEM_MAIL_EVENTS, () => api.adminSystemMailEventsRead({})],
      [ADMIN_API_PATHS.SYSTEM_MAILS_WAITING, () => api.adminSystemMailsWaitingRead({})],
      [
        fillPath(ADMIN_API_PATHS.SYSTEM_MAIL_LETTER, { id: ADMIN_TEST_USER_ID }),
        () => api.adminLetterRead(ADMIN_TEST_USER_ID, {}),
      ],
    ]
    for (const [path, read] of asked) {
      calls.length = 0
      reply(path, 200, { path })
      expect<unknown>(await read()).toEqual({ body: { path }, refusal: null })
      expect(calls.map((call) => call.url.pathname)).toEqual([path])
      expect(calls[0]?.url.search).toBe('')
    }
  })

  test('an id is put into the path as one piece, whatever it holds', async () => {
    const path = fillPath(ADMIN_API_PATHS.USER, { id: ADMIN_TEST_ODD_ID })
    reply(path, 200, ADMIN_TEST_ADA)
    await api.adminUserRead(ADMIN_TEST_ODD_ID)
    expect(calls[0]?.url.pathname).toBe(path)
    expect(calls[0]?.url.pathname.split('/')).toHaveLength(3)
    expect(calls[0]?.url.search).toBe('')
    expect(calls[0]?.url.hash).toBe('')
  })
})

describe('what a refused read becomes', () => {
  test('a signed-out answer is its own failure, so the panel can go to sign-in', async () => {
    refuse(ADMIN_API_PATHS.USERS, ADMIN_ERROR_CODES.ADMIN_SIGNED_OUT)
    const failed = await failure(adminDataOf(api.adminUsersRead({})))
    expect(failed).toBeInstanceOf(AdminSignedOut)
    expect(textOf(failed)).toBe(m['errors.admin.signedOut']())
  })

  test('a thing that is not there is its own failure, so its page can say so', async () => {
    const path = fillPath(ADMIN_API_PATHS.USER, { id: ADMIN_TEST_USER_ID })
    refuse(path, ADMIN_ERROR_CODES.ADMIN_MISSING)
    const failed = await failure(adminDataOf(api.adminUserRead(ADMIN_TEST_USER_ID)))
    expect(failed).toBeInstanceOf(AdminMissing)
    expect(textOf(failed)).toBe(m['errors.admin.missing']())
    expect(textOf(failed)).not.toContain(ADMIN_TEST_RAW_MESSAGE)
  })

  test('an API that does not know the address is out of reach, and never a missing user', async () => {
    const path = fillPath(ADMIN_API_PATHS.USER, { id: ADMIN_TEST_USER_ID })
    refuse(path, ADMIN_ERROR_CODES.ADMIN_NOT_FOUND)
    const failed = await failure(adminDataOf(api.adminUserRead(ADMIN_TEST_USER_ID)))
    expect(failed).toBeInstanceOf(AdminOutOfReach)
    expect(failed).not.toBeInstanceOf(AdminMissing)
    expect(textOf(failed)).toBe(m['errors.admin.notFound']())
  })

  test('any other refusal is out of reach with the text of its key, never the raw words', async () => {
    for (const code of [
      ADMIN_ERROR_CODES.ADMIN_BAD_REQUEST,
      ADMIN_ERROR_CODES.ADMIN_FAILED,
      ADMIN_ERROR_CODES.ADMIN_SIGN_IN_OFF,
    ]) {
      refuse(ADMIN_API_PATHS.VISITS, code)
      const failed = await failure(adminDataOf(api.adminVisitsRead({})))
      expect(failed).toBeInstanceOf(AdminOutOfReach)
      expect(failed).not.toBeInstanceOf(AdminSignedOut)
      expect(textOf(failed)).not.toContain(ADMIN_TEST_RAW_MESSAGE)
      expect(textOf(failed).length).toBeGreaterThan(10)
    }
  })

  test('an answer that is no refusal of the API, or no answer at all, is out of reach', async () => {
    reply(ADMIN_API_PATHS.OVERVIEW, 500, { nothing: true })
    expect(await failure(adminDataOf(api.adminOverviewRead({})))).toBeInstanceOf(AdminOutOfReach)
    reply(ADMIN_API_PATHS.OVERVIEW, 200, ADMIN_TEST_LIST, 'maybe')
    expect(await failure(adminDataOf(api.adminOverviewRead({})))).toBeInstanceOf(AdminOutOfReach)
    routes.clear()
    expect(await failure(adminDataOf(api.adminOverviewRead({})))).toBeInstanceOf(AdminOutOfReach)
    fetchMock.mockImplementation((async () => {
      throw new TypeError('network down')
    }) as never)
    expect(await failure(adminDataOf(api.adminOverviewRead({})))).toBeInstanceOf(AdminOutOfReach)
  })

  test('Access refusing the request is out of reach, with what Access said', async () => {
    reply(
      ADMIN_API_PATHS.USERS,
      403,
      {
        error: {
          code: ADMIN_ERROR_CODES.ADMIN_ACCESS_REQUIRED,
          messageKey: ADMIN_ERROR_DETAILS[ADMIN_ERROR_CODES.ADMIN_ACCESS_REQUIRED].messageKey,
        },
      },
      ADMIN_ACCESS.REFUSED_VALUE,
    )
    const failed = await failure(adminDataOf(api.adminUsersRead({})))
    expect(failed).toBeInstanceOf(AdminOutOfReach)
    expect(textOf(failed)).toBe(m['errors.admin.accessRequired']())
  })
})

describe('what the panel does when a read says the session is over', () => {
  const settled = async (
    client: QueryClient,
    mark: string,
    read: () => Promise<unknown>,
  ): Promise<void> => {
    const observer = new QueryObserver(client, {
      queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.USERS, mark],
      queryFn: read,
    })
    await new Promise<void>((resolve) => {
      const stop = observer.subscribe((result) => {
        if (result.isPending) return
        stop()
        resolve()
      })
    })
  }

  test('the session becomes signed out, which sends every page to sign-in', async () => {
    const client = adminQueryClient()
    client.setQueryData(ADMIN_SESSION_QUERY, { admin: ADMIN_TEST_ADA })
    refuse(ADMIN_API_PATHS.USERS, ADMIN_ERROR_CODES.ADMIN_SIGNED_OUT)
    await settled(client, ADMIN_ERROR_CODES.ADMIN_SIGNED_OUT, () => adminDataOf(api.adminUsersRead({})))
    expect<unknown>(client.getQueryData(ADMIN_SESSION_QUERY)).toEqual(ADMIN_SIGNED_OUT_STATE)
  })

  test('any other failure leaves the session as it is', async () => {
    const client = adminQueryClient()
    client.setQueryData(ADMIN_SESSION_QUERY, { admin: ADMIN_TEST_ADA })
    for (const code of [ADMIN_ERROR_CODES.ADMIN_MISSING, ADMIN_ERROR_CODES.ADMIN_FAILED]) {
      refuse(ADMIN_API_PATHS.USERS, code)
      await settled(client, code, () => adminDataOf(api.adminUsersRead({})))
    }
    expect<unknown>(client.getQueryData(ADMIN_SESSION_QUERY)).toEqual({ admin: ADMIN_TEST_ADA })
  })

  test('a failed read is not asked again by itself', async () => {
    const client = adminQueryClient()
    refuse(ADMIN_API_PATHS.USERS, ADMIN_ERROR_CODES.ADMIN_FAILED)
    await settled(client, ADMIN_ERROR_CODES.ADMIN_FAILED, () => adminDataOf(api.adminUsersRead({})))
    expect(calls).toHaveLength(1)
  })
})
