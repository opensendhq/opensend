import { DASHBOARD_SEAL_SIGN_USES } from '#api/constants/dashboard-platform'
import {
  DASHBOARD_BACKUP_CODE_ALPHABET,
  DASHBOARD_BACKUP_CODE_COUNT,
  DASHBOARD_BACKUP_CODE_GROUP,
  DASHBOARD_BACKUP_CODE_JOIN,
  DASHBOARD_BACKUP_CODE_LENGTH,
  DASHBOARD_BACKUP_CODE_ONE,
  DASHBOARD_BACKUP_CODE_SHAPE,
  DASHBOARD_BACKUP_CODE_ZERO,
  DASHBOARD_TOTP_ALPHABET,
  DASHBOARD_TOTP_BYTE_BITS,
  DASHBOARD_TOTP_BYTE_MASK,
  DASHBOARD_TOTP_BYTE_SIZE,
  DASHBOARD_TOTP_COUNTER_BYTES,
  DASHBOARD_TOTP_DIGITS,
  DASHBOARD_TOTP_GROUP_BITS,
  DASHBOARD_TOTP_GROUP_MASK,
  DASHBOARD_TOTP_HMAC,
  DASHBOARD_TOTP_MODULUS,
  DASHBOARD_TOTP_OFFSET_MASK,
  DASHBOARD_TOTP_PERIOD_MS,
  DASHBOARD_TOTP_PERIOD_SECONDS,
  DASHBOARD_TOTP_SECRET_BYTES,
  DASHBOARD_TOTP_SHAPE,
  DASHBOARD_TOTP_SHIFTS,
  DASHBOARD_TOTP_SIGN_MASK,
  DASHBOARD_TOTP_URI_ALGORITHM,
  DASHBOARD_TOTP_URI_SCHEME,
  DASHBOARD_TOTP_WINDOW,
  DASHBOARD_TWO_FACTOR_BLANKS,
} from '#api/constants/dashboard-two-factor'
import { sameText } from '#api/lib/dashboard/seal'

export const base32Of = (bytes: Uint8Array): string => {
  let held = 0
  let bits = 0
  let text = ''
  for (const byte of bytes) {
    held = (held << DASHBOARD_TOTP_BYTE_BITS) | byte
    bits += DASHBOARD_TOTP_BYTE_BITS
    while (bits >= DASHBOARD_TOTP_GROUP_BITS) {
      bits -= DASHBOARD_TOTP_GROUP_BITS
      text += DASHBOARD_TOTP_ALPHABET[(held >>> bits) & DASHBOARD_TOTP_GROUP_MASK] ?? ''
    }
    held &= (1 << bits) - 1
  }
  if (bits === 0) return text
  const last = (held << (DASHBOARD_TOTP_GROUP_BITS - bits)) & DASHBOARD_TOTP_GROUP_MASK
  return `${text}${DASHBOARD_TOTP_ALPHABET[last] ?? ''}`
}

export const bytesOfBase32 = (text: string): Uint8Array<ArrayBuffer> => {
  const bytes: number[] = []
  let held = 0
  let bits = 0
  for (const letter of text.toUpperCase()) {
    const group = DASHBOARD_TOTP_ALPHABET.indexOf(letter)
    if (group < 0) continue
    held = (held << DASHBOARD_TOTP_GROUP_BITS) | group
    bits += DASHBOARD_TOTP_GROUP_BITS
    if (bits < DASHBOARD_TOTP_BYTE_BITS) continue
    bits -= DASHBOARD_TOTP_BYTE_BITS
    bytes.push((held >>> bits) & DASHBOARD_TOTP_BYTE_MASK)
    held &= (1 << bits) - 1
  }
  return new Uint8Array(bytes)
}

export const totpSecret = (): string =>
  base32Of(crypto.getRandomValues(new Uint8Array(DASHBOARD_TOTP_SECRET_BYTES)))

export const totpStepAt = (now: number): number => Math.floor(now / DASHBOARD_TOTP_PERIOD_MS)

const counterOf = (step: number): Uint8Array<ArrayBuffer> => {
  const counter = new Uint8Array(DASHBOARD_TOTP_COUNTER_BYTES)
  let rest = step
  for (let at = counter.length - 1; at >= 0; at -= 1) {
    counter[at] = rest % DASHBOARD_TOTP_BYTE_SIZE
    rest = Math.floor(rest / DASHBOARD_TOTP_BYTE_SIZE)
  }
  return counter
}

export const totpCodeAt = async (secret: string, step: number): Promise<string> => {
  const key = await crypto.subtle.importKey(
    'raw',
    bytesOfBase32(secret),
    DASHBOARD_TOTP_HMAC,
    false,
    DASHBOARD_SEAL_SIGN_USES,
  )
  const digest = new Uint8Array(
    await crypto.subtle.sign(DASHBOARD_TOTP_HMAC.name, key, counterOf(step)),
  )
  const offset = (digest[digest.length - 1] ?? 0) & DASHBOARD_TOTP_OFFSET_MASK
  const binary = DASHBOARD_TOTP_SHIFTS.reduce((sum, shift, index) => {
    const mask = index === 0 ? DASHBOARD_TOTP_SIGN_MASK : DASHBOARD_TOTP_BYTE_MASK
    return sum | (((digest[offset + index] ?? 0) & mask) << shift)
  }, 0)
  return String(binary % DASHBOARD_TOTP_MODULUS).padStart(DASHBOARD_TOTP_DIGITS, '0')
}

export const totpStepOf = async (
  secret: string,
  code: string,
  now: number,
): Promise<number | null> => {
  if (!DASHBOARD_TOTP_SHAPE.test(code)) return null
  const current = totpStepAt(now)
  let found: number | null = null
  for (const drift of DASHBOARD_TOTP_WINDOW) {
    const step = current + drift
    const matches = sameText(await totpCodeAt(secret, step), code)
    if (matches && found === null) found = step
  }
  return found
}

export const totpUriOf = (secret: string, issuer: string, account: string): string => {
  const label = `${encodeURIComponent(issuer)}:${encodeURIComponent(account)}`
  return `${DASHBOARD_TOTP_URI_SCHEME}${label}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=${DASHBOARD_TOTP_URI_ALGORITHM}&digits=${DASHBOARD_TOTP_DIGITS}&period=${DASHBOARD_TOTP_PERIOD_SECONDS}`
}

export const typedCodeOf = (typed: string): string =>
  typed.trim().toLowerCase().replace(DASHBOARD_TWO_FACTOR_BLANKS, '')

export const isTotpCode = (code: string): boolean => DASHBOARD_TOTP_SHAPE.test(code)

export const backupCodeOf = (code: string): string | null => {
  const plain = code
    .replace(DASHBOARD_BACKUP_CODE_ZERO, '0')
    .replace(DASHBOARD_BACKUP_CODE_ONE, '1')
  return DASHBOARD_BACKUP_CODE_SHAPE.test(plain) ? plain : null
}

export const shownBackupCode = (code: string): string =>
  [code.slice(0, DASHBOARD_BACKUP_CODE_GROUP), code.slice(DASHBOARD_BACKUP_CODE_GROUP)].join(
    DASHBOARD_BACKUP_CODE_JOIN,
  )

const backupCode = (): string =>
  [...crypto.getRandomValues(new Uint8Array(DASHBOARD_BACKUP_CODE_LENGTH))]
    .map((byte) => DASHBOARD_BACKUP_CODE_ALPHABET[byte & DASHBOARD_TOTP_GROUP_MASK] ?? '')
    .join('')

export const newBackupCodes = (): string[] => {
  const codes = new Set<string>()
  while (codes.size < DASHBOARD_BACKUP_CODE_COUNT) codes.add(backupCode())
  return [...codes]
}
