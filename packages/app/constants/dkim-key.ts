import type {
  DkimForms,
  DkimKeyErrors,
  DkimKeyTypes,
  DkimNameErrors,
  DkimServers,
} from '@/types/interfaces/dkim-key'
import type { DkimForm, DkimKeyType } from '@/types/types/dkim-key'

export const DKIM_KEY_TYPES: DkimKeyTypes = {
  RSA_2048: 'rsa-2048',
  RSA_4096: 'rsa-4096',
  ED25519: 'ed25519',
  RSA_1024: 'rsa-1024',
}

export const DKIM_KEY_ERRORS: DkimKeyErrors = {
  NO_CRYPTO: 'no-crypto',
  NO_ED25519: 'no-ed25519',
  FAILED: 'failed',
}

export const DKIM_NAME_ERRORS: DkimNameErrors = {
  NO_DOMAIN: 'no-domain',
  DOMAIN: 'domain',
  NO_SELECTOR: 'no-selector',
  SELECTOR: 'selector',
  TOO_LONG: 'too-long',
}

export const DKIM_FORMS: DkimForms = {
  PKCS8: 'pkcs8',
  PKCS1: 'pkcs1',
  SEED: 'seed',
}

export const DKIM_FORM_ENDS: Record<DkimForm, string> = {
  pkcs8: '.key',
  pkcs1: '.pkcs1.key',
  seed: '.seed.key',
}

export const DKIM_SERVERS: DkimServers = {
  OPENDKIM: 'opendkim',
  RSPAMD: 'rspamd',
  NODEMAILER: 'nodemailer',
}

export const DKIM_VALUE_LENGTHS: Record<DkimKeyType, number> = {
  'rsa-2048': 410,
  'rsa-4096': 754,
  ed25519: 66,
  'rsa-1024': 234,
}

export const DKIM_SELECTORS: Record<DkimKeyType, string> = {
  'rsa-2048': 's1',
  'rsa-4096': 's1',
  ed25519: 'ed1',
  'rsa-1024': 's1',
}

export const DKIM_OTHER_SELECTOR: string = 's2'

export const DKIM_RSA_BITS: Record<DkimKeyType, number> = {
  'rsa-2048': 2048,
  'rsa-4096': 4096,
  ed25519: 0,
  'rsa-1024': 1024,
}

export const DKIM_RSA_NAME: string = 'RSASSA-PKCS1-v1_5'

export const DKIM_ED25519_NAME: string = 'Ed25519'

export const DKIM_HASH: string = 'SHA-256'

export const DKIM_RSA_EXPONENT: number[] = [1, 0, 1]

export const DKIM_KEY_USES: KeyUsage[] = ['sign', 'verify']

export const DKIM_SIGN_USES: KeyUsage[] = ['sign']

export const DKIM_VERIFY_USES: KeyUsage[] = ['verify']

export const DKIM_TEST_MESSAGE: string = 'from:test@example.com\r\nsubject:test'

export const DKIM_RSA_TAGS: string = 'v=DKIM1; k=rsa; p='

export const DKIM_ED25519_TAGS: string = 'v=DKIM1; k=ed25519; p='

export const DKIM_KEY_TAG: string = 'p='

export const DKIM_ZONE: string = '_domainkey'

export const DER_SEQUENCE: number = 0x30

export const DER_INTEGER: number = 0x02

export const DER_OCTET_STRING: number = 0x04

export const DER_LONG: number = 0x80

export const DER_LENGTH_BYTES: number = 4

export const DER_BYTE: number = 256

export const ED25519_SEED_BYTES: number = 32

export const PEM_LINE: RegExp = /.{1,64}/g

export const PEM_EDGES: RegExp = /-----[A-Z ]+-----/g

export const PEM_SPACE: RegExp = /\s+/g

export const PEM_PKCS8_LABEL: string = 'PRIVATE KEY'

export const PEM_PKCS1_LABEL: string = 'RSA PRIVATE KEY'

export const DKIM_NAME_MAX: number = 253

export const DKIM_URL_SCHEME: RegExp = /^[a-z][a-z\d+.-]*:\/\//

export const DKIM_LABEL: RegExp = /^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/

export const DKIM_DIGITS: RegExp = /^\d+$/

export const DKIM_SELECTOR_ZONE: RegExp = /\._domainkey(?:\..*)?$/s
