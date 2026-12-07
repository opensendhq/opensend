import { afterAll, beforeAll, beforeEach, describe, expect, jest, mock, spyOn, test } from 'bun:test'
import {
  ADMIN_TEST_ACCESS_PAGE,
  ADMIN_TEST_API,
  ADMIN_TEST_CALL_URL,
  ADMIN_TEST_CONTENT_TYPE,
  ADMIN_TEST_ENV,
  ADMIN_TEST_FLUSH_TURNS,
  ADMIN_TEST_HASH,
  ADMIN_TEST_HOUR_MS,
  ADMIN_TEST_HTML,
  ADMIN_TEST_JSON,
  ADMIN_TEST_JSON_PASSED,
  ADMIN_TEST_MARKED,
  ADMIN_TEST_PENDING,
  ADMIN_TEST_RAW_MESSAGE,
  ADMIN_TEST_SEARCH,
  ADMIN_TEST_UNMARKED,
  ADMIN_TEST_UNMARKED_401_MARKS,
} from '@/constants/admin-tests'
import { ADMIN_TEST_PATHS } from '@/constants/admin-test-paths'
import type { AdminTestSettled } from '@/types/interfaces/admin-tests'
import type { AdminHeaders } from '@/types/types/admin'
import { ADMIN_API_PATHS } from '@repo/api/constants/admin-api-paths'
import { ADMIN_ACCESS, ADMIN_ERROR_CODES } from '@repo/api/constants/admin-contract'
import { m } from '@repo/messages/paraglide/messages'

process.env[ADMIN_TEST_ENV] = ADMIN_TEST_API

const { adminFetch } = await import('@/lib/admin-fetch')
const { AdminOutOfReach } = await import('@/lib/admin-out-of-reach')
const { ADMIN_ACCESS_LEAVE_WAIT_MS, ADMIN_ACCESS_TRY_GAP_MS, ADMIN_ACCESS_TRY_KEY } = await import(
  '@/constants/admin-fetch'
)

const store = new Map<string, string>()
const assign = mock((_url: string) => {})
const fetchMock = spyOn(globalThis, 'fetch')
let clock = 0

const memoryStorage = {
  getItem: (key: string) => store.get(key) ?? null,
  setItem: (key: string, value: string) => {
    store.set(key, value)
  },
  removeItem: (key: string) => {
    store.delete(key)
  },
}

const location = {
  pathname: ADMIN_TEST_PATHS.DEEP,
  search: ADMIN_TEST_SEARCH,
  hash: ADMIN_TEST_HASH,
  assign,
}

const browserWith = (storage: unknown) => {
  Object.assign(globalThis, { window: { location, sessionStorage: storage } })
}

const answer = (body: string | null, status: number, headers: AdminHeaders) =>
  fetchMock.mockImplementation((async () => new Response(body, { status, headers })) as never)

const accessSignIn = () =>
  answer(ADMIN_TEST_ACCESS_PAGE, ADMIN_ACCESS.SIGN_IN_STATUS, {
    [ADMIN_TEST_CONTENT_TYPE]: ADMIN_TEST_HTML,
  })

const workerRefusal = (status: number, code: string, messageKey: string, type: string) =>
  answer(
    JSON.stringify({ error: { type: 'api_error', code, message: ADMIN_TEST_RAW_MESSAGE, messageKey } }),
    status,
    { [ADMIN_TEST_CONTENT_TYPE]: type, [ADMIN_ACCESS.MARK_HEADER]: ADMIN_ACCESS.REFUSED_VALUE },
  )

const flush = async () => {
  for (let turn = 0; turn < ADMIN_TEST_FLUSH_TURNS; turn += 1) await Promise.resolve()
}

const settle = async <T>(call: Promise<T>): Promise<AdminTestSettled | symbol> => {
  const outcome = call.then(
    (value): AdminTestSettled => ({ value }),
    (error: unknown): AdminTestSettled => ({ error }),
  )
  return Promise.race([outcome, flush().then(() => ADMIN_TEST_PENDING)])
}

const messageOf = (outcome: AdminTestSettled | symbol): string | null => {
  if (typeof outcome === 'symbol') return null
  expect(outcome.error).toBeInstanceOf(AdminOutOfReach)
  return outcome.error instanceof Error ? outcome.error.message : null
}

const responseOf = (outcome: AdminTestSettled | symbol): Response => {
  if (typeof outcome === 'symbol' || !(outcome.value instanceof Response)) {
    throw new Error('no answer came back')
  }
  return outcome.value
}

const sentInit = (index: number): RequestInit => fetchMock.mock.calls[index]?.[1] ?? {}

const advance = async (ms: number) => {
  jest.advanceTimersByTime(ms)
  await flush()
}

const returnedTo = (url: string) => new URL(url).searchParams.get(ADMIN_ACCESS.RETURN_PARAM)

const failure = (call: Promise<Response>): Promise<unknown> => call.catch((error: unknown) => error)

const failedWith = async (call: Promise<unknown>): Promise<string> => {
  const error = await call
  expect(error).toBeInstanceOf(AdminOutOfReach)
  return error instanceof Error ? error.message : ''
}

beforeAll(() => {
  jest.useFakeTimers()
})

beforeEach(() => {
  jest.advanceTimersByTime(ADMIN_TEST_HOUR_MS)
  clock = Date.now()
  store.clear()
  assign.mockClear()
  fetchMock.mockReset()
  browserWith(memoryStorage)
})

afterAll(() => {
  jest.useRealTimers()
  fetchMock.mockRestore()
})

describe('every call to the admin API', () => {
  test('carries the session cookie and the XMLHttpRequest header, and keeps its own headers', async () => {
    answer('{}', 200, ADMIN_TEST_JSON_PASSED)
    const outcome = await settle(
      adminFetch(ADMIN_TEST_CALL_URL, {
        method: 'POST',
        headers: { [ADMIN_TEST_CONTENT_TYPE]: ADMIN_TEST_JSON },
        body: '{}',
      }),
    )
    expect(outcome).not.toBe(ADMIN_TEST_PENDING)
    const init = sentInit(0)
    const headers = new Headers(init.headers)
    expect(init.credentials).toBe('include')
    expect(init.method).toBe('POST')
    expect(headers.get(ADMIN_ACCESS.REQUESTED_WITH_HEADER)).toBe(ADMIN_ACCESS.REQUESTED_WITH_VALUE)
    expect(headers.get(ADMIN_TEST_CONTENT_TYPE)).toBe(ADMIN_TEST_JSON)
  })

  test('a call with no options still carries both', async () => {
    answer('{}', 200, ADMIN_TEST_JSON_PASSED)
    await settle(adminFetch(ADMIN_TEST_CALL_URL))
    const init = sentInit(0)
    expect(init.credentials).toBe('include')
    expect(new Headers(init.headers).get(ADMIN_ACCESS.REQUESTED_WITH_HEADER)).toBe(
      ADMIN_ACCESS.REQUESTED_WITH_VALUE,
    )
  })

  test('a call that never got an answer is out of reach', async () => {
    fetchMock.mockImplementation((async () => {
      throw new TypeError('Failed to fetch')
    }) as never)
    expect(messageOf(await settle(adminFetch(ADMIN_TEST_CALL_URL)))).toBe(m['admin.reach.unexpected']())
    expect(assign).not.toHaveBeenCalled()
  })
})

describe("the Worker's own Access refusal", () => {
  test('a 403 is out of reach, with the text of the key the Worker sent, and never navigates', async () => {
    workerRefusal(403, ADMIN_ERROR_CODES.ADMIN_ACCESS_REQUIRED, 'errors.admin.accessRequired', ADMIN_TEST_JSON)
    const outcome = await settle(adminFetch(ADMIN_TEST_CALL_URL))
    expect(messageOf(outcome)).toBe(m['errors.admin.accessRequired']())
    expect(messageOf(outcome)).not.toContain(ADMIN_TEST_RAW_MESSAGE)
    expect(assign).not.toHaveBeenCalled()
    expect(store.size).toBe(0)
  })

  test('a 503 is out of reach with the unavailable text and never navigates', async () => {
    workerRefusal(503, ADMIN_ERROR_CODES.ADMIN_ACCESS_UNAVAILABLE, 'errors.admin.accessUnavailable', ADMIN_TEST_JSON)
    expect(messageOf(await settle(adminFetch(ADMIN_TEST_CALL_URL)))).toBe(m['errors.admin.accessUnavailable']())
    expect(assign).not.toHaveBeenCalled()
  })

  test('the mark is read before anything else, so a marked 401 that is not JSON never navigates', async () => {
    answer(ADMIN_TEST_ACCESS_PAGE, 401, {
      [ADMIN_TEST_CONTENT_TYPE]: ADMIN_TEST_HTML,
      [ADMIN_ACCESS.MARK_HEADER]: ADMIN_ACCESS.REFUSED_VALUE,
    })
    expect(messageOf(await settle(adminFetch(ADMIN_TEST_CALL_URL)))).toBe(m['admin.reach.refused']())
    expect(assign).not.toHaveBeenCalled()
    expect(store.size).toBe(0)
  })
})

describe("Cloudflare Access's own 401", () => {
  test('sends the page once through the return path, keeping the deep path, query and hash', async () => {
    accessSignIn()
    const outcome = await settle(adminFetch(ADMIN_TEST_CALL_URL))
    expect(outcome).toBe(ADMIN_TEST_PENDING)
    expect(assign).toHaveBeenCalledTimes(1)
    const target = new URL(assign.mock.calls[0]?.[0] ?? '')
    expect(target.origin).toBe(ADMIN_TEST_API)
    expect(target.pathname).toBe(ADMIN_API_PATHS.ACCESS_RETURN)
    expect(returnedTo(target.toString())).toBe(
      ADMIN_TEST_PATHS.DEEP + ADMIN_TEST_SEARCH + ADMIN_TEST_HASH,
    )
    expect(store.get(ADMIN_ACCESS_TRY_KEY)).toBe(String(clock))
  })

  test('the call waits for the page to leave, at most 15 seconds, then fails as out of reach', async () => {
    accessSignIn()
    const call = failure(adminFetch(ADMIN_TEST_CALL_URL))
    expect(await settle(call)).toBe(ADMIN_TEST_PENDING)
    await advance(ADMIN_ACCESS_LEAVE_WAIT_MS - 1)
    expect(await settle(call)).toBe(ADMIN_TEST_PENDING)
    await advance(1)
    expect(await failedWith(call)).toBe(m['admin.reach.signInAgain']())
    expect(ADMIN_ACCESS_LEAVE_WAIT_MS).toBe(15_000)
    expect(assign).toHaveBeenCalledTimes(1)
  })

  test('calls that meet the refusal meanwhile wait for the same deadline and never navigate again', async () => {
    accessSignIn()
    const first = failure(adminFetch(ADMIN_TEST_CALL_URL))
    await flush()
    await advance(5_000)
    const second = failure(adminFetch(ADMIN_TEST_CALL_URL))
    expect(await settle(second)).toBe(ADMIN_TEST_PENDING)
    await advance(ADMIN_ACCESS_LEAVE_WAIT_MS - 5_000 - 1)
    expect(await settle(first)).toBe(ADMIN_TEST_PENDING)
    expect(await settle(second)).toBe(ADMIN_TEST_PENDING)
    await advance(1)
    expect(await failedWith(first)).toBe(m['admin.reach.signInAgain']())
    expect(await failedWith(second)).toBe(m['admin.reach.signInAgain']())
    expect(assign).toHaveBeenCalledTimes(1)
  })

  test('a second refusal within the minute fails at once and never navigates again', async () => {
    accessSignIn()
    const first = failure(adminFetch(ADMIN_TEST_CALL_URL))
    await flush()
    await advance(ADMIN_ACCESS_LEAVE_WAIT_MS)
    await first
    await advance(ADMIN_ACCESS_TRY_GAP_MS - ADMIN_ACCESS_LEAVE_WAIT_MS - 1)
    expect(messageOf(await settle(adminFetch(ADMIN_TEST_CALL_URL)))).toBe(m['admin.reach.signInAgain']())
    expect(ADMIN_ACCESS_TRY_GAP_MS).toBe(60_000)
    expect(assign).toHaveBeenCalledTimes(1)
  })

  test('a try stored by an earlier page in this tab counts against the minute', async () => {
    store.set(ADMIN_ACCESS_TRY_KEY, String(clock - ADMIN_ACCESS_TRY_GAP_MS + 1))
    accessSignIn()
    expect(messageOf(await settle(adminFetch(ADMIN_TEST_CALL_URL)))).toBe(m['admin.reach.signInAgain']())
    expect(assign).not.toHaveBeenCalled()
  })

  test('once the minute has passed it navigates again', async () => {
    store.set(ADMIN_ACCESS_TRY_KEY, String(clock - ADMIN_ACCESS_TRY_GAP_MS))
    accessSignIn()
    const call = failure(adminFetch(ADMIN_TEST_CALL_URL))
    expect(await settle(call)).toBe(ADMIN_TEST_PENDING)
    expect(assign).toHaveBeenCalledTimes(1)
    expect(store.get(ADMIN_ACCESS_TRY_KEY)).toBe(String(clock))
    await advance(ADMIN_ACCESS_LEAVE_WAIT_MS)
    await call
  })

  test('a stored try in the future does not lock the tab out, and is replaced', async () => {
    store.set(ADMIN_ACCESS_TRY_KEY, String(clock + ADMIN_TEST_HOUR_MS))
    accessSignIn()
    const call = failure(adminFetch(ADMIN_TEST_CALL_URL))
    expect(await settle(call)).toBe(ADMIN_TEST_PENDING)
    expect(assign).toHaveBeenCalledTimes(1)
    expect(store.get(ADMIN_ACCESS_TRY_KEY)).toBe(String(clock))
    await advance(ADMIN_ACCESS_LEAVE_WAIT_MS)
    await call
  })

  test('a tab without session storage fails as out of reach and never navigates', async () => {
    browserWith(undefined)
    accessSignIn()
    expect(messageOf(await settle(adminFetch(ADMIN_TEST_CALL_URL)))).toBe(m['admin.reach.signInAgain']())
    expect(assign).not.toHaveBeenCalled()
  })

  test('a tab whose session storage refuses to be read fails as out of reach', async () => {
    Object.assign(globalThis, {
      window: {
        location,
        get sessionStorage() {
          throw new Error('SecurityError')
        },
      },
    })
    accessSignIn()
    expect(messageOf(await settle(adminFetch(ADMIN_TEST_CALL_URL)))).toBe(m['admin.reach.signInAgain']())
    expect(assign).not.toHaveBeenCalled()
  })

  test('a tab whose session storage refuses the write fails as out of reach', async () => {
    browserWith({
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    })
    accessSignIn()
    expect(messageOf(await settle(adminFetch(ADMIN_TEST_CALL_URL)))).toBe(m['admin.reach.signInAgain']())
    expect(assign).not.toHaveBeenCalled()
  })
})

describe('every other answer', () => {
  test("a 401 the Worker marked as past its check is the Worker's own and passes through as it is", async () => {
    const signedOut = JSON.stringify({ error: { code: ADMIN_ERROR_CODES.ADMIN_SIGNED_OUT } })
    answer(signedOut, 401, ADMIN_TEST_JSON_PASSED)
    const response = responseOf(await settle(adminFetch(ADMIN_TEST_CALL_URL)))
    expect(response.status).toBe(401)
    expect(await response.text()).toBe(signedOut)
    expect(assign).not.toHaveBeenCalled()
    expect(store.size).toBe(0)
  })

  test("a JSON 401 without the Worker's mark is Access's, never a signed-out answer, and navigates", async () => {
    for (const mark of ADMIN_TEST_UNMARKED_401_MARKS) {
      store.clear()
      assign.mockClear()
      answer(JSON.stringify({ error: { code: ADMIN_ERROR_CODES.ADMIN_SIGNED_OUT } }), 401, {
        [ADMIN_TEST_CONTENT_TYPE]: ADMIN_TEST_JSON,
        ...mark,
      })
      const call = failure(adminFetch(ADMIN_TEST_CALL_URL))
      expect(await settle(call)).toBe(ADMIN_TEST_PENDING)
      expect(assign).toHaveBeenCalledTimes(1)
      await advance(ADMIN_ACCESS_LEAVE_WAIT_MS)
      expect(await failedWith(call)).toBe(m['admin.reach.signInAgain']())
      await advance(ADMIN_ACCESS_TRY_GAP_MS)
    }
  })

  test("an answer without the Worker's mark that is not a 401 fails as out of reach, whatever it says", async () => {
    for (const unmarked of ADMIN_TEST_UNMARKED) {
      answer(unmarked.body, unmarked.status, unmarked.headers)
      expect(messageOf(await settle(adminFetch(ADMIN_TEST_CALL_URL)))).toBe(m['admin.reach.unexpected']())
    }
    expect(assign).not.toHaveBeenCalled()
    expect(store.size).toBe(0)
  })

  test('a marked answer passes through whatever its status and type', async () => {
    for (const marked of ADMIN_TEST_MARKED) {
      answer(marked.body, marked.status, marked.headers)
      expect(responseOf(await settle(adminFetch(ADMIN_TEST_CALL_URL))).status).toBe(marked.status)
    }
    expect(assign).not.toHaveBeenCalled()
  })

  test('a 401 with no content type at all is treated as Access and navigates', async () => {
    answer(null, 401, {})
    const call = failure(adminFetch(ADMIN_TEST_CALL_URL))
    expect(await settle(call)).toBe(ADMIN_TEST_PENDING)
    expect(assign).toHaveBeenCalledTimes(1)
    await advance(ADMIN_ACCESS_LEAVE_WAIT_MS)
    await call
  })
})
