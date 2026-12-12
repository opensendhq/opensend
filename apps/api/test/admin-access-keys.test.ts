import { afterEach, beforeEach, describe, expect, mock, setSystemTime, spyOn, test } from 'bun:test'
import { ADMIN_ACCESS_APPLICATION, ADMIN_ACCESS_KEYS } from '#api/constants/admin-access'
import { adminAccessKeys, forgetAdminAccessKeys } from '#api/lib/admin/access-keys'
import { verifyAdminAccessToken } from '#api/lib/admin/access-token'
import { SignJWT, exportJWK, generateKeyPair } from 'jose'
import type { JSONWebKeySet, JWK, KeyLike } from 'jose'

const ALG = ADMIN_ACCESS_KEYS.ALGORITHM
const SECOND_MS = 1000

const pairOf = async () => generateKeyPair(ALG, { extractable: true })
const team = await pairOf()
const rotated = await pairOf()
const TEAM_KID = 'team-key'
const ROTATED_KID = 'rotated-key'

const publicJwk = async (key: KeyLike, kid: string): Promise<JWK> => ({
  ...(await exportJWK(key)),
  kid,
  alg: ALG,
  use: 'sig',
})

const TEAM_KEY = await publicJwk(team.publicKey, TEAM_KID)
const ROTATED_KEY = await publicJwk(rotated.publicKey, ROTATED_KID)
const published: JSONWebKeySet = { keys: [TEAM_KEY] }
const publishedAfterRotation: JSONWebKeySet = { keys: [ROTATED_KEY, TEAM_KEY] }
const PRIVATE_KEY: JWK = {
  ...(await exportJWK(team.privateKey)),
  kid: TEAM_KID,
  alg: ALG,
  use: 'sig',
}
const shortPair = (await crypto.subtle.generateKey(
  {
    name: 'RSASSA-PKCS1-v1_5',
    modulusLength: 1024,
    publicExponent: new Uint8Array([1, 0, 1]),
    hash: 'SHA-256',
  },
  true,
  ['sign', 'verify'],
)) as CryptoKeyPair
const SHORT_KEY: JWK = { ...(await exportJWK(shortPair.publicKey)), kid: TEAM_KID }

const sign = async (key: KeyLike, kid: string): Promise<string> =>
  new SignJWT({ type: ADMIN_ACCESS_APPLICATION.TOKEN_TYPE, email: 'admin@example.test' })
    .setProtectedHeader({ alg: ALG, kid })
    .setIssuer(ADMIN_ACCESS_APPLICATION.TEAM_URL)
    .setAudience([ADMIN_ACCESS_APPLICATION.AUDIENCE])
    .setIssuedAt()
    .setExpirationTime(
      Math.floor(Date.now() / SECOND_MS) + (3 * ADMIN_ACCESS_KEYS.MAX_STALE) / SECOND_MS,
    )
    .sign(key)

const TEAM_TOKEN = await sign(team.privateKey, TEAM_KID)
const ROTATED_TOKEN = await sign(rotated.privateKey, ROTATED_KID)
const madeUpToken = async (index: number) => sign(rotated.privateKey, `made-up-${index}`)

const realFetch = globalThis.fetch
let served = mock(async (..._args: unknown[]): Promise<Response> => Response.json(published))
let now = Date.now()

const later = (ms: number): void => {
  now += ms
  setSystemTime(new Date(now))
}

const failing = async (): Promise<Response> => {
  throw new TypeError('fetch failed')
}

const check = async (token: string): Promise<boolean | null> => {
  try {
    return await verifyAdminAccessToken(token)
  } catch {
    return null
  }
}

const hold = (answer: JSONWebKeySet) => {
  const waiting: (() => void)[] = []
  served.mockImplementation(
    () => new Promise<Response>((resolve) => waiting.push(() => resolve(Response.json(answer)))),
  )
  return (): void => {
    served.mockImplementation(async () => Response.json(answer))
    for (const release of waiting.splice(0)) release()
  }
}

const settle = async (): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 50))
}

const BAD_ANSWERS: [string, () => Response][] = [
  ['a 404', () => Response.json(published, { status: 404 })],
  ['a 500', () => new Response('down', { status: 500 })],
  ['a 204', () => new Response(null, { status: 204 })],
  ['a 203 holding good keys', () => Response.json(published, { status: 203 })],
  ['text that is not JSON', () => new Response('<html>sign in</html>')],
  ['JSON that is not an object', () => Response.json('keys')],
  ['no keys', () => Response.json({})],
  ['keys that are not a list', () => Response.json({ keys: 'none' })],
  ['an empty list of keys', () => Response.json({ keys: [] })],
  ['a list of things that are not keys', () => Response.json({ keys: [null, 'key', 7, []] })],
  [
    'only a shared secret',
    () => Response.json({ keys: [{ kty: 'oct', k: 'c2VjcmV0', kid: TEAM_KID }] }),
  ],
  ['only a key for encryption', () => Response.json({ keys: [{ ...TEAM_KEY, use: 'enc' }] })],
  [
    'only a key for another algorithm',
    () => Response.json({ keys: [{ ...TEAM_KEY, alg: 'RS512' }] }),
  ],
  ['only a key without an id', () => Response.json({ keys: [{ ...TEAM_KEY, kid: undefined }] })],
  ['only a key with an empty id', () => Response.json({ keys: [{ ...TEAM_KEY, kid: '' }] })],
  ['only a key shorter than 2048 bits', () => Response.json({ keys: [SHORT_KEY] })],
  ['only a key WebCrypto refuses', () => Response.json({ keys: [{ ...TEAM_KEY, n: '!!!' }] })],
  ['only a private key', () => Response.json({ keys: [PRIVATE_KEY] })],
  [
    'only a key with no operations, which jose skips',
    () => Response.json({ keys: [{ ...TEAM_KEY, key_ops: [] }] }),
  ],
  [
    'only a key not meant for verifying',
    () => Response.json({ keys: [{ ...TEAM_KEY, key_ops: ['encrypt'] }] }),
  ],
  [
    'only a key whose extractable flag is not a boolean',
    () => Response.json({ keys: [{ ...TEAM_KEY, ext: 'yes' }] }),
  ],
]

beforeEach(() => {
  forgetAdminAccessKeys()
  now = Date.now()
  setSystemTime(new Date(now))
  served = mock(async (..._args: unknown[]): Promise<Response> => Response.json(published))
  globalThis.fetch = served as unknown as typeof fetch
  spyOn(console, 'warn').mockImplementation(() => {})
  spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  globalThis.fetch = realFetch
  setSystemTime()
  mock.restore()
  forgetAdminAccessKeys()
})

describe('how long the keys are kept', () => {
  test('keys are read once and kept fresh for the TTL', async () => {
    expect(await check(TEAM_TOKEN)).toBe(true)
    later(ADMIN_ACCESS_KEYS.TTL - SECOND_MS)
    expect(await check(TEAM_TOKEN)).toBe(true)
    expect(served).toHaveBeenCalledTimes(1)
    later(2 * SECOND_MS)
    expect(await check(TEAM_TOKEN)).toBe(true)
    expect(served).toHaveBeenCalledTimes(2)
  })

  test('a cold isolate whose read fails is unavailable, and reads again only after the cooldown', async () => {
    served.mockImplementation(failing)
    expect(await check(TEAM_TOKEN)).toBeNull()
    later(ADMIN_ACCESS_KEYS.REFETCH_COOLDOWN - SECOND_MS)
    expect(await check(TEAM_TOKEN)).toBeNull()
    expect(served).toHaveBeenCalledTimes(1)
    later(2 * SECOND_MS)
    served.mockImplementation(async () => Response.json(published))
    expect(await check(TEAM_TOKEN)).toBe(true)
    expect(served).toHaveBeenCalledTimes(2)
  })

  test('keys past their freshness keep working while reads fail, with one read per cooldown', async () => {
    expect(await check(TEAM_TOKEN)).toBe(true)
    later(ADMIN_ACCESS_KEYS.TTL + SECOND_MS)
    served.mockImplementation(async () => new Response('down', { status: 502 }))
    expect(await check(TEAM_TOKEN)).toBe(true)
    expect(await check(TEAM_TOKEN)).toBe(true)
    expect(served).toHaveBeenCalledTimes(2)
    later(ADMIN_ACCESS_KEYS.REFETCH_COOLDOWN + SECOND_MS)
    expect(await check(TEAM_TOKEN)).toBe(true)
    expect(served).toHaveBeenCalledTimes(3)
  })

  test('keys are not used past MAX_STALE beyond their freshness, whatever the endpoint answers', async () => {
    expect(await check(TEAM_TOKEN)).toBe(true)
    later(ADMIN_ACCESS_KEYS.TTL + ADMIN_ACCESS_KEYS.MAX_STALE - SECOND_MS)
    served.mockImplementation(failing)
    expect(await check(TEAM_TOKEN)).toBe(true)
    later(ADMIN_ACCESS_KEYS.REFETCH_COOLDOWN + SECOND_MS)
    expect(await check(TEAM_TOKEN)).toBeNull()
    await expect(adminAccessKeys()).rejects.toThrow()
  })

  for (const [name, answer] of BAD_ANSWERS) {
    test(`an answer with ${name} is a failed read and is never kept`, async () => {
      served.mockImplementation(async () => answer())
      expect(await check(TEAM_TOKEN)).toBeNull()
      forgetAdminAccessKeys()
      served.mockImplementation(async () => Response.json(published))
      expect(await check(TEAM_TOKEN)).toBe(true)
      later(ADMIN_ACCESS_KEYS.TTL + SECOND_MS)
      served.mockImplementation(async () => answer())
      expect(await check(TEAM_TOKEN)).toBe(true)
      expect((await adminAccessKeys()).keys).toEqual([TEAM_KEY])
    })
  }

  test('only the usable keys of an answer are kept', async () => {
    served.mockImplementation(async () =>
      Response.json({ keys: [{ ...TEAM_KEY, key_ops: [] }, PRIVATE_KEY, ROTATED_KEY, SHORT_KEY] }),
    )
    expect((await adminAccessKeys()).keys).toEqual([ROTATED_KEY])
  })
})

describe('when Access rotates its keys', () => {
  test('a new key id reads the keys again, unless they were read within the cooldown', async () => {
    expect(await check(TEAM_TOKEN)).toBe(true)
    served.mockImplementation(async () => Response.json(publishedAfterRotation))
    expect(await check(ROTATED_TOKEN)).toBe(false)
    expect(served).toHaveBeenCalledTimes(1)
    later(ADMIN_ACCESS_KEYS.REFETCH_COOLDOWN + SECOND_MS)
    expect(await check(ROTATED_TOKEN)).toBe(true)
    expect(served).toHaveBeenCalledTimes(2)
    expect(await check(TEAM_TOKEN)).toBe(true)
    expect(served).toHaveBeenCalledTimes(2)
  })

  test('a refresh that fails is unavailable, and the known keys keep working', async () => {
    expect(await check(TEAM_TOKEN)).toBe(true)
    later(ADMIN_ACCESS_KEYS.REFETCH_COOLDOWN + SECOND_MS)
    served.mockImplementation(failing)
    expect(await check(ROTATED_TOKEN)).toBeNull()
    expect(await check(ROTATED_TOKEN)).toBeNull()
    expect(served).toHaveBeenCalledTimes(2)
    expect(await check(TEAM_TOKEN)).toBe(true)
    expect(served).toHaveBeenCalledTimes(2)
    later(ADMIN_ACCESS_KEYS.REFETCH_COOLDOWN + SECOND_MS)
    served.mockImplementation(async () => Response.json(publishedAfterRotation))
    expect(await check(ROTATED_TOKEN)).toBe(true)
    expect(served).toHaveBeenCalledTimes(3)
  })

  test('a flood of made-up key ids within the cooldown reads nothing more', async () => {
    expect(await check(TEAM_TOKEN)).toBe(true)
    for (let index = 0; index < 25; index += 1) {
      expect(await check(await madeUpToken(index))).toBe(false)
    }
    expect(served).toHaveBeenCalledTimes(1)
  })

  test('a flood of made-up key ids after the cooldown makes one read, and none passes', async () => {
    expect(await check(TEAM_TOKEN)).toBe(true)
    later(ADMIN_ACCESS_KEYS.REFETCH_COOLDOWN + SECOND_MS)
    const tokens = await Promise.all(Array.from({ length: 25 }, (_, index) => madeUpToken(index)))
    const results = await Promise.all(tokens.map(check))
    expect(results.every((result) => result !== true)).toBe(true)
    expect(served).toHaveBeenCalledTimes(2)
    for (const token of tokens) expect(await check(token)).toBe(false)
    expect(served).toHaveBeenCalledTimes(2)
  })
})

describe('reads under way', () => {
  test('while one request reads stale keys again, the others use the keys the isolate has', async () => {
    expect(await check(TEAM_TOKEN)).toBe(true)
    later(ADMIN_ACCESS_KEYS.TTL + SECOND_MS)
    const release = hold(published)
    const first = check(TEAM_TOKEN)
    await settle()
    expect(await check(TEAM_TOKEN)).toBe(true)
    expect(await check(TEAM_TOKEN)).toBe(true)
    expect(served).toHaveBeenCalledTimes(2)
    release()
    expect(await first).toBe(true)
  })

  test('a cold isolate reads for every request that arrives before the first read ends', async () => {
    const release = hold(published)
    const pending = [check(TEAM_TOKEN), check(TEAM_TOKEN), check(TEAM_TOKEN)]
    await settle()
    expect(served).toHaveBeenCalledTimes(3)
    release()
    expect(await Promise.all(pending)).toEqual([true, true, true])
  })

  test('a refresh while another read is under way is unavailable', async () => {
    expect(await check(TEAM_TOKEN)).toBe(true)
    later(ADMIN_ACCESS_KEYS.TTL + SECOND_MS)
    const release = hold(publishedAfterRotation)
    const first = check(TEAM_TOKEN)
    await settle()
    expect(await check(ROTATED_TOKEN)).toBeNull()
    expect(served).toHaveBeenCalledTimes(2)
    release()
    expect(await first).toBe(true)
    expect(await check(ROTATED_TOKEN)).toBe(true)
  })

  test('a read that outlives its timeout is aborted and is a failed read', async () => {
    const controller = new AbortController()
    const timeout = spyOn(AbortSignal, 'timeout').mockImplementation(() => controller.signal)
    served.mockImplementation(
      (_input: unknown, init?: unknown) =>
        new Promise<Response>((_resolve, reject) => {
          const signal = (init as RequestInit | undefined)?.signal
          signal?.addEventListener('abort', () => reject(signal.reason))
        }),
    )
    const pending = check(TEAM_TOKEN)
    await settle()
    expect(timeout).toHaveBeenCalledWith(ADMIN_ACCESS_KEYS.TIMEOUT)
    const init = served.mock.calls[0]?.[1] as RequestInit | undefined
    expect(init?.signal).toBe(controller.signal)
    controller.abort(new DOMException('timed out', 'TimeoutError'))
    expect(await pending).toBeNull()
    expect(served).toHaveBeenCalledTimes(1)
  })
})

describe('where the keys are read from', () => {
  test('one address, and no redirect is followed', async () => {
    await adminAccessKeys()
    expect(served).toHaveBeenCalledTimes(1)
    const [address, init] = served.mock.calls[0] as [unknown, RequestInit | undefined]
    expect(String(address)).toBe('https://blog-5id-pages.cloudflareaccess.com/cdn-cgi/access/certs')
    expect(init?.redirect).toBe('manual')
  })

  test('a redirect answered instead of the keys is a failed read, never followed', async () => {
    for (const status of [301, 302, 307, 308]) {
      forgetAdminAccessKeys()
      served.mockClear()
      served.mockImplementation(
        async () => new Response(null, { status, headers: { location: 'https://elsewhere.test/keys' } }),
      )
      await expect(adminAccessKeys()).rejects.toThrow()
      expect(served).toHaveBeenCalledTimes(1)
    }
  })
})
