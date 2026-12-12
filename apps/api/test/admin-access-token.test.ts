import { afterEach, beforeEach, describe, expect, mock, setSystemTime, spyOn, test } from 'bun:test'
import { ADMIN_ACCESS_APPLICATION, ADMIN_ACCESS_KEYS } from '#api/constants/admin-access'
import { ADMIN_API_PATHS } from '#api/constants/admin-api-paths'
import { ADMIN_ERROR_CODES } from '#api/constants/admin-contract'
import { adminAccessRefusal } from '#api/lib/admin/access'
import { forgetAdminAccessKeys } from '#api/lib/admin/access-keys'
import { verifyAdminAccessToken } from '#api/lib/admin/access-token'
import { SignJWT, exportJWK, generateKeyPair } from 'jose'
import type { JSONWebKeySet, JWTPayload, KeyLike } from 'jose'

const PANEL = 'https://adm.example.test'
const API = 'https://api-adm.example.test'

const ALG = ADMIN_ACCESS_KEYS.ALGORITHM
const SECOND_MS = 1000

const pairOf = async () => generateKeyPair(ALG, { extractable: true })
const team = await pairOf()
const foreign = await pairOf()
const TEAM_KID = 'team-key'
const FOREIGN_KID = 'foreign-key'

const published: JSONWebKeySet = {
  keys: [{ ...(await exportJWK(team.publicKey)), kid: TEAM_KID, alg: ALG, use: 'sig' }],
}

interface SignOptions {
  key?: KeyLike
  kid?: string
  claims?: JWTPayload
  issuer?: string
  audience?: string
  expiresAt?: number
}

const sign = async (options: SignOptions = {}): Promise<string> => {
  const nowSeconds = Math.floor(Date.now() / SECOND_MS)
  return new SignJWT({
    type: ADMIN_ACCESS_APPLICATION.TOKEN_TYPE,
    email: 'admin@example.test',
    ...options.claims,
  })
    .setProtectedHeader({ alg: ALG, kid: options.kid ?? TEAM_KID })
    .setIssuer(options.issuer ?? ADMIN_ACCESS_APPLICATION.TEAM_URL)
    .setAudience([options.audience ?? ADMIN_ACCESS_APPLICATION.AUDIENCE])
    .setIssuedAt(nowSeconds)
    .setExpirationTime(options.expiresAt ?? nowSeconds + 300)
    .sign(options.key ?? team.privateKey)
}

const base64url = (value: unknown): string =>
  Buffer.from(JSON.stringify(value)).toString('base64url')

const realFetch = globalThis.fetch
let served = mock(async (..._args: unknown[]): Promise<Response> => Response.json(published))
let logged: unknown[][] = []

beforeEach(() => {
  forgetAdminAccessKeys()
  setSystemTime()
  served = mock(async (..._args: unknown[]): Promise<Response> => Response.json(published))
  globalThis.fetch = served as unknown as typeof fetch
  logged = []
  spyOn(console, 'warn').mockImplementation((...args: unknown[]) => void logged.push(args))
  spyOn(console, 'error').mockImplementation((...args: unknown[]) => void logged.push(args))
})

afterEach(() => {
  globalThis.fetch = realFetch
  setSystemTime()
  mock.restore()
  forgetAdminAccessKeys()
})

describe('the Access token check', () => {
  test('a token Access signed for the admin application passes', async () => {
    expect(await verifyAdminAccessToken(await sign())).toBe(true)
    expect(served).toHaveBeenCalledTimes(1)
    expect(String(served.mock.calls[0]?.[0])).toBe(ADMIN_ACCESS_KEYS.URL)
  })

  test('a token from another team, for another application or expired is refused', async () => {
    const nowSeconds = Math.floor(Date.now() / SECOND_MS)
    const refusedTokens = [
      await sign({ issuer: 'https://someone-else.cloudflareaccess.com' }),
      await sign({ audience: 'f'.repeat(64) }),
      await sign({ expiresAt: nowSeconds - ADMIN_ACCESS_APPLICATION.CLOCK_TOLERANCE_SECONDS - 5 }),
      await sign({ key: foreign.privateKey }),
    ]
    for (const token of refusedTokens) expect(await verifyAdminAccessToken(token)).toBe(false)
  })

  test('a token expired within the clock tolerance still passes', async () => {
    const nowSeconds = Math.floor(Date.now() / SECOND_MS)
    const token = await sign({ expiresAt: nowSeconds - ADMIN_ACCESS_APPLICATION.CLOCK_TOLERANCE_SECONDS + 10 })
    expect(await verifyAdminAccessToken(token)).toBe(true)
  })

  test('the tolerance is one minute: fifty seconds late passes, seventy does not', async () => {
    const nowSeconds = Math.floor(Date.now() / SECOND_MS)
    expect(await verifyAdminAccessToken(await sign({ expiresAt: nowSeconds - 50 }))).toBe(true)
    expect(await verifyAdminAccessToken(await sign({ expiresAt: nowSeconds - 70 }))).toBe(false)
  })

  test('a token without an expiry is refused', async () => {
    const token = await new SignJWT({ type: ADMIN_ACCESS_APPLICATION.TOKEN_TYPE })
      .setProtectedHeader({ alg: ALG, kid: TEAM_KID })
      .setIssuer(ADMIN_ACCESS_APPLICATION.TEAM_URL)
      .setAudience(ADMIN_ACCESS_APPLICATION.AUDIENCE)
      .sign(team.privateKey)
    expect(await verifyAdminAccessToken(token)).toBe(false)
  })

  test('the meta ticket Access signs for a signed-out visitor is refused, as is a token with no type', async () => {
    expect(await verifyAdminAccessToken(await sign({ claims: { type: 'meta' } }))).toBe(false)
    expect(await verifyAdminAccessToken(await sign({ claims: { type: undefined } }))).toBe(false)
  })

  test('only RS256 is taken, even from a key that names no algorithm', async () => {
    const pss = await generateKeyPair('PS256', { extractable: true })
    const { alg: _alg, ...unnamed } = await exportJWK(pss.publicKey)
    served.mockImplementation(async () => Response.json({ keys: [{ ...unnamed, kid: 'pss-key' }] }))
    const token = await new SignJWT({ type: ADMIN_ACCESS_APPLICATION.TOKEN_TYPE })
      .setProtectedHeader({ alg: 'PS256', kid: 'pss-key' })
      .setIssuer(ADMIN_ACCESS_APPLICATION.TEAM_URL)
      .setAudience(ADMIN_ACCESS_APPLICATION.AUDIENCE)
      .setExpirationTime('5m')
      .sign(pss.privateKey)
    expect(await verifyAdminAccessToken(token)).toBe(false)
    expect(served).toHaveBeenCalledTimes(0)
  })

  test('HS256 with the public key as the secret and alg none are refused', async () => {
    const secret = new TextEncoder().encode(JSON.stringify(published.keys[0]))
    const hmac = await new SignJWT({ type: ADMIN_ACCESS_APPLICATION.TOKEN_TYPE })
      .setProtectedHeader({ alg: 'HS256', kid: TEAM_KID })
      .setIssuer(ADMIN_ACCESS_APPLICATION.TEAM_URL)
      .setAudience(ADMIN_ACCESS_APPLICATION.AUDIENCE)
      .setExpirationTime('5m')
      .sign(secret)
    const claims = {
      type: ADMIN_ACCESS_APPLICATION.TOKEN_TYPE,
      iss: ADMIN_ACCESS_APPLICATION.TEAM_URL,
      aud: ADMIN_ACCESS_APPLICATION.AUDIENCE,
      exp: Math.floor(Date.now() / SECOND_MS) + 300,
    }
    const none = `${base64url({ alg: 'none', kid: TEAM_KID })}.${base64url(claims)}.`
    expect(await verifyAdminAccessToken(hmac)).toBe(false)
    expect(await verifyAdminAccessToken(none)).toBe(false)
  })

  test('garbage is a refusal, never an error', async () => {
    for (const token of ['x', 'a.b.c', '...', '%%%.%%%.%%%', `${base64url({ alg: ALG })}.e30.`]) {
      expect(await verifyAdminAccessToken(token)).toBe(false)
    }
  })

  test('a token whose header names no RS256 key is refused before any key is read', async () => {
    const claims = base64url({ type: ADMIN_ACCESS_APPLICATION.TOKEN_TYPE })
    const unreadable = [
      'x',
      'a.b.c',
      '..',
      `${base64url({ alg: ALG })}.${claims}.sig`,
      `${base64url({ alg: ALG, kid: '' })}.${claims}.sig`,
      `${base64url({ alg: ALG, kid: 7 })}.${claims}.sig`,
      `${base64url({ kid: TEAM_KID })}.${claims}.sig`,
      `${base64url({ alg: 'HS256', kid: TEAM_KID })}.${claims}.sig`,
      `${base64url({ alg: 'PS256', kid: TEAM_KID })}.${claims}.sig`,
      `${base64url({ alg: 'none', kid: TEAM_KID })}.${claims}.`,
    ]
    for (const token of unreadable) expect(await verifyAdminAccessToken(token)).toBe(false)
    expect(served).toHaveBeenCalledTimes(0)
  })

  test('the token rules hold on the second check too, after the keys were read again', async () => {
    const rotated = await pairOf()
    const ROTATED_KID = 'rotated-key'
    const after: JSONWebKeySet = {
      keys: [
        { ...(await exportJWK(rotated.publicKey)), kid: ROTATED_KID, alg: ALG, use: 'sig' },
        ...published.keys,
      ],
    }
    const rotate = async (options: SignOptions): Promise<boolean> => {
      forgetAdminAccessKeys()
      setSystemTime()
      served.mockImplementation(async () => Response.json(published))
      expect(await verifyAdminAccessToken(await sign())).toBe(true)
      const signedAt = Math.floor(Date.now() / SECOND_MS)
      const token = await sign({
        ...options,
        key: rotated.privateKey,
        kid: ROTATED_KID,
        expiresAt: options.expiresAt ?? signedAt + 300,
      })
      setSystemTime(new Date(Date.now() + ADMIN_ACCESS_KEYS.REFETCH_COOLDOWN + SECOND_MS))
      served.mockImplementation(async () => Response.json(after))
      return verifyAdminAccessToken(token)
    }
    expect(await rotate({})).toBe(true)
    expect(await rotate({ audience: 'f'.repeat(64) })).toBe(false)
    expect(await rotate({ issuer: 'https://someone-else.cloudflareaccess.com' })).toBe(false)
    expect(await rotate({ claims: { type: 'meta' } })).toBe(false)
    expect(await rotate({ expiresAt: Math.floor(Date.now() / SECOND_MS) - 3600 })).toBe(false)
    setSystemTime()
    expect(await rotate({ expiresAt: Math.floor(Date.now() / SECOND_MS) - 600 })).toBe(false)

    forgetAdminAccessKeys()
    setSystemTime()
    served.mockClear()
    served.mockImplementation(async () => Response.json(published))
    expect(await verifyAdminAccessToken(await sign())).toBe(true)
    const withoutExpiry = await new SignJWT({ type: ADMIN_ACCESS_APPLICATION.TOKEN_TYPE })
      .setProtectedHeader({ alg: ALG, kid: ROTATED_KID })
      .setIssuer(ADMIN_ACCESS_APPLICATION.TEAM_URL)
      .setAudience([ADMIN_ACCESS_APPLICATION.AUDIENCE])
      .sign(rotated.privateKey)
    setSystemTime(new Date(Date.now() + ADMIN_ACCESS_KEYS.REFETCH_COOLDOWN + SECOND_MS))
    served.mockImplementation(async () => Response.json(after))
    expect(await verifyAdminAccessToken(withoutExpiry)).toBe(false)
    expect(served).toHaveBeenCalledTimes(2)
  })

  test('only a key the keys do not name reads them again: a bad signature under a known key does not', async () => {
    expect(await verifyAdminAccessToken(await sign())).toBe(true)
    setSystemTime(new Date(Date.now() + ADMIN_ACCESS_KEYS.REFETCH_COOLDOWN + SECOND_MS))
    const forged = await sign({ key: foreign.privateKey })
    expect(await verifyAdminAccessToken(forged)).toBe(false)
    expect(await verifyAdminAccessToken(await sign({ audience: 'f'.repeat(64) }))).toBe(false)
    expect(await verifyAdminAccessToken(await sign({ claims: { type: 'meta' } }))).toBe(false)
    expect(served).toHaveBeenCalledTimes(1)
  })

  test('a service token is refused: Access lets only a person in, never a program', async () => {
    const program = { email: undefined, sub: '', common_name: 'a1b2c3d4e5.access' }
    expect(await verifyAdminAccessToken(await sign({ claims: program }))).toBe(false)
    expect(
      await verifyAdminAccessToken(await sign({ claims: { common_name: 'a1b2c3d4e5.access' } })),
    ).toBe(false)
    expect(await verifyAdminAccessToken(await sign({ claims: { email: '' } }))).toBe(false)
    expect(await verifyAdminAccessToken(await sign({ claims: { email: '   ' } }))).toBe(false)
    expect(await verifyAdminAccessToken(await sign({ claims: { email: 7 } as never }))).toBe(false)
    expect(await verifyAdminAccessToken(await sign())).toBe(true)
  })

  test('app is the only type taken, whatever else a token calls itself', async () => {
    for (const type of ['meta', 'org', 'application', 'APP', '', 1, null, ['app']]) {
      expect(await verifyAdminAccessToken(await sign({ claims: { type } as never }))).toBe(false)
    }
  })

  test('a token naming a key the team never published reads the keys once more and is refused', async () => {
    expect(await verifyAdminAccessToken(await sign())).toBe(true)
    setSystemTime(new Date(Date.now() + ADMIN_ACCESS_KEYS.REFETCH_COOLDOWN + SECOND_MS))
    const token = await sign({ key: foreign.privateKey, kid: FOREIGN_KID })
    expect(await verifyAdminAccessToken(token)).toBe(false)
    expect(served).toHaveBeenCalledTimes(2)
  })

  test('keys that cannot be read are an error, never a refusal', async () => {
    served.mockImplementation(async () => {
      throw new TypeError('fetch failed')
    })
    await expect(verifyAdminAccessToken(await sign())).rejects.toThrow()
  })

  test('no log line carries the token', async () => {
    const tokens = [
      await sign({ claims: { type: 'meta' } }),
      await sign({ key: foreign.privateKey }),
    ]
    for (const token of tokens) await verifyAdminAccessToken(token)
    await adminAccessRefusal(
      new Request(`${API}${ADMIN_API_PATHS.SESSION}`, {
        headers: { [ADMIN_ACCESS_APPLICATION.TOKEN_HEADER]: tokens[0] ?? '' },
      }),
      PANEL,
    )
    expect(logged.length).toBeGreaterThan(0)
    const written = JSON.stringify(logged)
    for (const token of tokens) {
      expect(written).not.toContain(token)
      expect(written).not.toContain(token.split('.')[2] ?? token)
    }
  })
})

describe('where the token is read from', () => {
  const requestWith = (headers: Record<string, string>) =>
    new Request(`${API}${ADMIN_API_PATHS.SESSION}`, { headers })

  test('the Access header alone carries it, and a request without one reads no key', async () => {
    const token = await sign()
    expect(await adminAccessRefusal(requestWith({}), PANEL)).toBe(
      ADMIN_ERROR_CODES.ADMIN_ACCESS_REQUIRED,
    )
    expect(
      await adminAccessRefusal(
        requestWith({
          cookie: `CF_Authorization=${token}`,
          authorization: `Bearer ${token}`,
        }),
        PANEL,
      ),
    ).toBe(ADMIN_ERROR_CODES.ADMIN_ACCESS_REQUIRED)
    expect(served).toHaveBeenCalledTimes(0)
    expect(
      await adminAccessRefusal(
        requestWith({ [ADMIN_ACCESS_APPLICATION.TOKEN_HEADER]: token }),
        PANEL,
      ),
    ).toBeNull()
  })

  test('keys that cannot be read answer that Access is unavailable', async () => {
    served.mockImplementation(async () => new Response('down', { status: 502 }))
    expect(
      await adminAccessRefusal(
        requestWith({ [ADMIN_ACCESS_APPLICATION.TOKEN_HEADER]: await sign() }),
        PANEL,
      ),
    ).toBe(ADMIN_ERROR_CODES.ADMIN_ACCESS_UNAVAILABLE)
  })
})
