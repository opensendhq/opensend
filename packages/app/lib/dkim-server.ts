import { DKIM_FORMS, DKIM_KEY_TYPES, DKIM_SERVERS } from '@/constants/dkim-key'
import { DKIM_SERVER_PATHS } from '@/constants/dkim-server-paths'
import { dkimFileName, dkimRsaSelectorBeside } from '@/lib/dkim-key'
import type { DkimNames, DkimServerFile } from '@/types/interfaces/dkim-key'
import type { DkimKeyType, DkimServer } from '@/types/types/dkim-key'

const keyFileOf = (names: DkimNames): string => dkimFileName(names, DKIM_FORMS.PKCS8)

const rsaBeside = (names: DkimNames): DkimNames => ({
  ...names,
  selector: dkimRsaSelectorBeside(names.selector),
})

const opendkimRsa = (names: DkimNames): DkimServerFile[] => [
  {
    name: 'opendkim.conf',
    code: `Domain      ${names.domain}
Selector    ${names.selector}
KeyFile     ${DKIM_SERVER_PATHS.OPENDKIM_KEYS}${keyFileOf(names)}`,
  },
]

const opendkimBoth = (names: DkimNames): DkimServerFile[] => {
  const { domain, selector } = names
  const rsa = rsaBeside(names)
  const folder = DKIM_SERVER_PATHS.OPENDKIM_KEYS

  return [
    {
      name: 'opendkim.conf',
      code: `KeyTable              file:${DKIM_SERVER_PATHS.OPENDKIM_KEY_TABLE}
SigningTable          refile:${DKIM_SERVER_PATHS.OPENDKIM_SIGNING_TABLE}
MultipleSignatures    yes`,
    },
    {
      name: DKIM_SERVER_PATHS.OPENDKIM_KEY_TABLE,
      code: `rsa-key    ${domain}:${rsa.selector}:${folder}${keyFileOf(rsa)}:rsa-sha256
ed-key     ${domain}:${selector}:${folder}${keyFileOf(names)}:ed25519-sha256`,
    },
    {
      name: DKIM_SERVER_PATHS.OPENDKIM_SIGNING_TABLE,
      code: `*@${domain}    rsa-key
*@${domain}    ed-key`,
    },
  ]
}

const rspamdSection = (names: DkimNames, isEd25519: boolean): string => {
  const folder = DKIM_SERVER_PATHS.RSPAMD_KEYS
  if (!isEd25519) {
    return `domain {
  ${names.domain} {
    path = "${folder}${keyFileOf(names)}";
    selector = "${names.selector}";
  }
}`
  }
  const rsa = rsaBeside(names)
  return `domain {
  ${names.domain} {
    selectors [
      {
        path: "${folder}${keyFileOf(rsa)}";
        selector: "${rsa.selector}";
      },
      {
        path: "${folder}${keyFileOf(names)}";
        selector: "${names.selector}";
      }
    ]
  }
}`
}

const rspamd = (names: DkimNames, isEd25519: boolean): DkimServerFile[] => [
  {
    name: 'local.d/dkim_signing.conf',
    code: `${names.domain === names.zone ? '' : 'use_esld = false;\n\n'}${rspamdSection(names, isEd25519)}`,
  },
]

const nodemailer = (names: DkimNames): DkimServerFile[] => [
  {
    name: 'mail.mjs',
    language: 'ts',
    code: `import { readFileSync } from 'node:fs'
import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: 465,
  secure: true,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
  dkim: {
    domainName: '${names.domain}',
    keySelector: '${names.selector}',
    privateKey: readFileSync('./${keyFileOf(names)}', 'utf8'),
  },
})`,
  },
]

export const dkimServerFiles = (
  server: DkimServer,
  type: DkimKeyType,
  names: DkimNames,
): DkimServerFile[] => {
  const isEd25519 = type === DKIM_KEY_TYPES.ED25519
  if (server === DKIM_SERVERS.OPENDKIM) return isEd25519 ? opendkimBoth(names) : opendkimRsa(names)
  if (server === DKIM_SERVERS.RSPAMD) return rspamd(names, isEd25519)
  return isEd25519 ? [] : nodemailer(names)
}

export const dkimLookupCommand = ({ full }: DkimNames): string => `nslookup -type=TXT ${full}`

export const dkimPublicKeyCommand = (type: DkimKeyType, names: DkimNames): string => {
  const rawKeyOnly = type === DKIM_KEY_TYPES.ED25519 ? ' | tail -c 32' : ''
  return `openssl pkey -in ${keyFileOf(names)} -pubout -outform DER${rawKeyOnly} | openssl base64 -A`
}
