import {
  DER_BYTE,
  DER_INTEGER,
  DER_LENGTH_BYTES,
  DER_LONG,
  DER_OCTET_STRING,
  DER_SEQUENCE,
  DKIM_DIGITS,
  DKIM_ED25519_NAME,
  DKIM_ED25519_TAGS,
  DKIM_FORM_ENDS,
  DKIM_HASH,
  DKIM_KEY_ERRORS,
  DKIM_KEY_TAG,
  DKIM_KEY_TYPES,
  DKIM_KEY_USES,
  DKIM_LABEL,
  DKIM_NAME_ERRORS,
  DKIM_NAME_MAX,
  DKIM_OTHER_SELECTOR,
  DKIM_RSA_BITS,
  DKIM_RSA_EXPONENT,
  DKIM_RSA_NAME,
  DKIM_RSA_TAGS,
  DKIM_SELECTOR_ZONE,
  DKIM_SELECTORS,
  DKIM_SIGN_USES,
  DKIM_TEST_MESSAGE,
  DKIM_URL_SCHEME,
  DKIM_VERIFY_USES,
  DKIM_ZONE,
  ED25519_SEED_BYTES,
  PEM_EDGES,
  PEM_LINE,
  PEM_PKCS1_LABEL,
  PEM_PKCS8_LABEL,
  PEM_SPACE,
} from '@/constants/dkim-key'
import { DNS_LAST_DOT } from '@/constants/dns-names'
import { dnsHelperUnwrapped, dnsHelperZoneOf } from '@/lib/dns-helper-name'
import { dnsPartOf, dnsPieces } from '@/lib/dns-names'
import { base64Of, bytesOfBase64, bytesOfText } from '@/lib/site-tool-bytes'
import type {
  DerPart,
  DkimKey,
  DkimMadeKey,
  DkimNames,
  DkimReadNames,
} from '@/types/interfaces/dkim-key'
import type { DkimAlgorithm, DkimForm, DkimKeyType } from '@/types/types/dkim-key'
import type { SiteToolBytes } from '@/types/types/site-tool-bytes'

export const derPartAt = (bytes: Uint8Array, at: number, until: number): DerPart | null => {
  const tag = bytes[at]
  const first = bytes[at + 1]
  if (tag === undefined || first === undefined || at + 2 > until) return null
  let length = first
  let from = at + 2
  if (first >= DER_LONG) {
    const size = first - DER_LONG
    if (size === 0 || size > DER_LENGTH_BYTES || from + size > until) return null
    length = 0
    for (const byte of bytes.subarray(from, from + size)) length = length * DER_BYTE + byte
    from += size
  }
  const end = from + length
  return end <= until ? { tag, from, end } : null
}

const keyInPkcs8 = (bytes: Uint8Array): DerPart | null => {
  const whole = derPartAt(bytes, 0, bytes.length)
  if (whole?.tag !== DER_SEQUENCE) return null
  const version = derPartAt(bytes, whole.from, whole.end)
  if (version?.tag !== DER_INTEGER) return null
  const algorithm = derPartAt(bytes, version.end, whole.end)
  if (algorithm?.tag !== DER_SEQUENCE) return null
  const key = derPartAt(bytes, algorithm.end, whole.end)
  return key?.tag === DER_OCTET_STRING ? key : null
}

export const pkcs1Of = (pkcs8: Uint8Array): Uint8Array | null => {
  const key = keyInPkcs8(pkcs8)
  return key && derPartAt(pkcs8, key.from, key.end)?.tag === DER_SEQUENCE
    ? pkcs8.subarray(key.from, key.end)
    : null
}

export const ed25519SeedOf = (pkcs8: Uint8Array): Uint8Array | null => {
  const key = keyInPkcs8(pkcs8)
  const seed = key && derPartAt(pkcs8, key.from, key.end)
  return seed?.tag === DER_OCTET_STRING && seed.end - seed.from === ED25519_SEED_BYTES
    ? pkcs8.subarray(seed.from, seed.end)
    : null
}

export const pemOf = (label: string, bytes: Uint8Array): string =>
  [
    `-----BEGIN ${label}-----`,
    ...(base64Of(bytes).match(PEM_LINE) ?? []),
    `-----END ${label}-----`,
    '',
  ].join('\n')

export const bytesOfPem = (pem: string): SiteToolBytes | null =>
  bytesOfBase64(pem.replace(PEM_EDGES, '').replace(PEM_SPACE, ''))

export const dkimValueOf = (type: DkimKeyType, publicKey: Uint8Array): string =>
  `${type === DKIM_KEY_TYPES.ED25519 ? DKIM_ED25519_TAGS : DKIM_RSA_TAGS}${base64Of(publicKey)}`

export const dkimPublicKeyIn = (value: string): SiteToolBytes | null =>
  bytesOfBase64(value.slice(value.lastIndexOf(DKIM_KEY_TAG) + DKIM_KEY_TAG.length))

export const dkimZoneLine = (full: string, value: string): string => {
  const pieces = dnsPieces(value).map((piece) => `"${piece}"`)
  return pieces.length === 1
    ? `${full}. IN TXT ${pieces.join('')}`
    : [`${full}. IN TXT (`, ...pieces.map((piece) => `  ${piece}`), ')'].join('\n')
}

const algorithmOf = (type: DkimKeyType): DkimAlgorithm =>
  type === DKIM_KEY_TYPES.ED25519
    ? { name: DKIM_ED25519_NAME }
    : {
        name: DKIM_RSA_NAME,
        modulusLength: DKIM_RSA_BITS[type],
        publicExponent: new Uint8Array(DKIM_RSA_EXPONENT),
        hash: DKIM_HASH,
      }

export const dkimHalvesMatch = async (
  subtle: SubtleCrypto,
  { type, value, pkcs8 }: Pick<DkimKey, 'type' | 'value' | 'pkcs8'>,
): Promise<boolean> => {
  const shared = dkimPublicKeyIn(value)
  const secret = bytesOfPem(pkcs8)
  if (!shared || !secret) return false
  const algorithm = algorithmOf(type)
  const form = type === DKIM_KEY_TYPES.ED25519 ? 'raw' : 'spki'
  const message = bytesOfText(DKIM_TEST_MESSAGE)
  try {
    const verifying = await subtle.importKey(form, shared, algorithm, false, DKIM_VERIFY_USES)
    const signing = await subtle.importKey('pkcs8', secret, algorithm, false, DKIM_SIGN_USES)
    const signature = await subtle.sign(algorithm.name, signing, message)
    return await subtle.verify(algorithm.name, verifying, signature, message)
  } catch {
    return false
  }
}

const exportedKey = async (
  subtle: SubtleCrypto,
  type: DkimKeyType,
  { publicKey, privateKey }: CryptoKeyPair,
): Promise<DkimKey> => {
  const isEd25519 = type === DKIM_KEY_TYPES.ED25519
  const shared = new Uint8Array(await subtle.exportKey(isEd25519 ? 'raw' : 'spki', publicKey))
  const secret = new Uint8Array(await subtle.exportKey('pkcs8', privateKey))
  const inner = isEd25519 ? ed25519SeedOf(secret) : pkcs1Of(secret)
  const key: DkimKey = {
    type,
    value: dkimValueOf(type, shared),
    pkcs8: pemOf(PEM_PKCS8_LABEL, secret),
    pkcs1: inner && !isEd25519 ? pemOf(PEM_PKCS1_LABEL, inner) : null,
    seed: inner && isEd25519 ? `${base64Of(inner)}\n` : null,
    checked: false,
  }
  return { ...key, checked: await dkimHalvesMatch(subtle, key) }
}

export const makeDkimKey = async (
  type: DkimKeyType,
  subtle: SubtleCrypto | undefined,
): Promise<DkimMadeKey> => {
  if (!subtle) return { key: null, error: DKIM_KEY_ERRORS.NO_CRYPTO }
  try {
    const pair = await subtle.generateKey(algorithmOf(type), true, DKIM_KEY_USES)
    if (!('privateKey' in pair)) return { key: null, error: DKIM_KEY_ERRORS.FAILED }
    const key = await exportedKey(subtle, type, pair)
    return key.checked ? { key, error: null } : { key: null, error: DKIM_KEY_ERRORS.FAILED }
  } catch {
    return {
      key: null,
      error:
        type === DKIM_KEY_TYPES.ED25519 ? DKIM_KEY_ERRORS.NO_ED25519 : DKIM_KEY_ERRORS.FAILED,
    }
  }
}

const asciiHost = (host: string): string | null => {
  try {
    return new URL(`http://${host}`).hostname
  } catch {
    return null
  }
}

const isName = (name: string): boolean => name.split('.').every((label) => DKIM_LABEL.test(label))

export const dkimDomainOf = (typed: string): string | null => {
  const address = dnsHelperUnwrapped(typed).toLowerCase().replace(DKIM_URL_SCHEME, '')
  const domain = asciiHost(address)?.replace(DNS_LAST_DOT, '') ?? ''
  const last = domain.split('.').at(-1) ?? ''
  return domain.includes('.') && isName(domain) && !DKIM_DIGITS.test(last) ? domain : null
}

export const dkimSelectorOf = (typed: string): string | null => {
  const selector = dnsHelperUnwrapped(typed).toLowerCase().replace(DKIM_SELECTOR_ZONE, '')
  return isName(selector) ? selector : null
}

export const dkimNamesOf = (domainTyped: string, selectorTyped: string): DkimReadNames => {
  const domain = dkimDomainOf(domainTyped)
  const selector = dkimSelectorOf(selectorTyped)
  const full = `${selector}.${DKIM_ZONE}.${domain}`
  const fits = full.length <= DKIM_NAME_MAX
  const zone = domain ? dnsHelperZoneOf(domain) : ''
  return {
    names:
      domain && selector && fits
        ? { domain, selector, zone, host: dnsPartOf(full, zone), full }
        : null,
    domainError: domain
      ? null
      : domainTyped.trim()
        ? DKIM_NAME_ERRORS.DOMAIN
        : DKIM_NAME_ERRORS.NO_DOMAIN,
    selectorError: selector
      ? domain && !fits
        ? DKIM_NAME_ERRORS.TOO_LONG
        : null
      : selectorTyped.trim()
        ? DKIM_NAME_ERRORS.SELECTOR
        : DKIM_NAME_ERRORS.NO_SELECTOR,
  }
}

export const dkimFileName = ({ domain, selector }: DkimNames, form: DkimForm): string =>
  `${domain}.${selector}${DKIM_FORM_ENDS[form]}`

export const dkimRsaSelectorBeside = (selector: string): string =>
  selector === DKIM_SELECTORS['rsa-2048'] ? DKIM_OTHER_SELECTOR : DKIM_SELECTORS['rsa-2048']
