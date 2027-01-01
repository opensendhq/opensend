import type { DkimKeyError, DkimKeyType, DkimNameError } from '@/types/types/dkim-key'
import type { Language } from '@repo/ui/types/types/docs'

export interface DkimKeyTypes {
  RSA_2048: 'rsa-2048'
  RSA_4096: 'rsa-4096'
  ED25519: 'ed25519'
  RSA_1024: 'rsa-1024'
}

export interface DkimKeyErrors {
  NO_CRYPTO: 'no-crypto'
  NO_ED25519: 'no-ed25519'
  FAILED: 'failed'
}

export interface DkimForms {
  PKCS8: 'pkcs8'
  PKCS1: 'pkcs1'
  SEED: 'seed'
}

export interface DkimServers {
  OPENDKIM: 'opendkim'
  RSPAMD: 'rspamd'
  NODEMAILER: 'nodemailer'
}

export interface DkimNameErrors {
  NO_DOMAIN: 'no-domain'
  DOMAIN: 'domain'
  NO_SELECTOR: 'no-selector'
  SELECTOR: 'selector'
  TOO_LONG: 'too-long'
}

export interface DerPart {
  tag: number
  from: number
  end: number
}

export interface DkimKey {
  type: DkimKeyType
  value: string
  pkcs8: string
  pkcs1: string | null
  seed: string | null
  checked: boolean
}

export interface DkimMadeKey {
  key: DkimKey | null
  error: DkimKeyError | null
}

export interface DkimNames {
  domain: string
  selector: string
  zone: string
  host: string
  full: string
}

export interface DkimReadNames {
  names: DkimNames | null
  domainError: DkimNameError | null
  selectorError: DkimNameError | null
}

export interface DkimServerFile {
  name: string
  code: string
  language?: Language
}
