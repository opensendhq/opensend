import { DASHBOARD_HASH, DASHBOARD_HEX_PAD, DASHBOARD_HEX_RADIX } from '#api/constants/dashboard'
import { DASHBOARD_COOKIE_SIGN_SPLIT } from '#api/constants/dashboard-auth'
import {
  DASHBOARD_SEAL_CIPHER,
  DASHBOARD_SEAL_DERIVE,
  DASHBOARD_SEAL_HEX_PAIR,
  DASHBOARD_SEAL_INFO,
  DASHBOARD_SEAL_IV_BYTES,
  DASHBOARD_SEAL_KDF,
  DASHBOARD_SEAL_KEY_BITS,
  DASHBOARD_SEAL_MIN_SECRET,
  DASHBOARD_SEAL_SIGN,
  DASHBOARD_SEAL_SIGN_USES,
  DASHBOARD_SEAL_SALT,
  DASHBOARD_SEAL_SEPARATOR,
  DASHBOARD_SEAL_USES,
  DASHBOARD_SEAL_VERSION,
} from '#api/constants/dashboard-platform'

const bytesOf = (text: string) => new TextEncoder().encode(text)

const hexOf = (bytes: Uint8Array): string =>
  [...bytes].map((byte) => byte.toString(DASHBOARD_HEX_RADIX).padStart(DASHBOARD_HEX_PAD, '0')).join('')

const unhex = (hex: string) =>
  new Uint8Array((hex.match(DASHBOARD_SEAL_HEX_PAIR) ?? []).map((pair) => parseInt(pair, DASHBOARD_HEX_RADIX)))

const keyOf = async (secret: string): Promise<CryptoKey> => {
  const material = await crypto.subtle.importKey(
    'raw',
    bytesOf(secret),
    DASHBOARD_SEAL_KDF,
    false,
    DASHBOARD_SEAL_DERIVE,
  )
  return crypto.subtle.deriveKey(
    {
      name: DASHBOARD_SEAL_KDF,
      hash: DASHBOARD_HASH,
      salt: bytesOf(DASHBOARD_SEAL_SALT),
      info: bytesOf(DASHBOARD_SEAL_INFO),
    },
    material,
    { name: DASHBOARD_SEAL_CIPHER, length: DASHBOARD_SEAL_KEY_BITS },
    false,
    DASHBOARD_SEAL_USES,
  )
}

export const sealed = async (secret: string, plain: string): Promise<string> => {
  const iv = crypto.getRandomValues(new Uint8Array(DASHBOARD_SEAL_IV_BYTES))
  const cipher = await crypto.subtle.encrypt(
    { name: DASHBOARD_SEAL_CIPHER, iv },
    await keyOf(secret),
    bytesOf(plain),
  )
  return [DASHBOARD_SEAL_VERSION, hexOf(iv), hexOf(new Uint8Array(cipher))].join(
    DASHBOARD_SEAL_SEPARATOR,
  )
}

export const isSealed = (value: string): boolean =>
  value.startsWith(`${DASHBOARD_SEAL_VERSION}${DASHBOARD_SEAL_SEPARATOR}`)

export const unsealed = async (secret: string, value: string | null): Promise<string | null> => {
  const [version, iv, cipher] = (value ?? '').split(DASHBOARD_SEAL_SEPARATOR)
  if (version !== DASHBOARD_SEAL_VERSION || !iv || !cipher) return null
  try {
    const plain = await crypto.subtle.decrypt(
      { name: DASHBOARD_SEAL_CIPHER, iv: unhex(iv) },
      await keyOf(secret),
      unhex(cipher),
    )
    return new TextDecoder().decode(plain)
  } catch {
    return null
  }
}

export const signedWith = async (secret: string, value: string): Promise<string> => {
  if (secret.length < DASHBOARD_SEAL_MIN_SECRET) return ''
  const key = await crypto.subtle.importKey(
    'raw',
    bytesOf(secret),
    DASHBOARD_SEAL_SIGN,
    false,
    DASHBOARD_SEAL_SIGN_USES,
  )
  return hexOf(new Uint8Array(await crypto.subtle.sign(DASHBOARD_SEAL_SIGN.name, key, bytesOf(value))))
}

export const hashOfBytes = async (bytes: Uint8Array<ArrayBuffer>): Promise<string> =>
  hexOf(new Uint8Array(await crypto.subtle.digest(DASHBOARD_HASH, bytes)))

export const signedCookieValue = (value: string, signature: string): string =>
  encodeURIComponent(
    `${value}${DASHBOARD_COOKIE_SIGN_SPLIT}${btoa(String.fromCharCode(...unhex(signature)))}`,
  )

export const sameText = (left: string, right: string): boolean => {
  if (left.length !== right.length) return false
  let difference = 0
  for (let at = 0; at < left.length; at++) difference |= left.charCodeAt(at) ^ right.charCodeAt(at)
  return difference === 0
}
