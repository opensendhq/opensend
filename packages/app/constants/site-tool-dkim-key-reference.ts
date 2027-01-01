import { DKIM_KEY_TYPES, DKIM_VALUE_LENGTHS } from '@/constants/dkim-key'
import { DNS_TXT_PIECE } from '@/constants/dns-names'
import { SITE_TOOL_DKIM_TYPE_FACES } from '@/constants/site-tool-dkim-key-generator'
import type { DkimKeyType } from '@/types/types/dkim-key'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_TOOL_DKIM_RFC: string = 'https://www.rfc-editor.org/rfc/rfc6376.html'

const valueLength = (type: DkimKeyType): string => {
  const length = DKIM_VALUE_LENGTHS[type]
  const strings = Math.ceil(length / DNS_TXT_PIECE)
  return strings === 1
    ? m['site.tools.dkimKeyGenerator.typesLengthOne']({ length })
    : m['site.tools.dkimKeyGenerator.typesLengthMany']({ length, strings })
}

const typeRow = (type: DkimKeyType, rule: string, note: string): string[] => [
  SITE_TOOL_DKIM_TYPE_FACES[type].label(),
  valueLength(type),
  rule,
  note,
]

export const siteToolDkimTypesHead = (): string[] => [
  m['site.tools.dkimKeyGenerator.typesKey'](),
  m['site.tools.dkimKeyGenerator.typesLength'](),
  m['site.tools.dkimKeyGenerator.typesRule'](),
  m['site.tools.dkimKeyGenerator.typesNote'](),
]

export const siteToolDkimTypesRows = (): string[][] => [
  typeRow(
    DKIM_KEY_TYPES.RSA_2048,
    m['site.tools.dkimKeyGenerator.rows.rsa2048Rule'](),
    m['site.tools.dkimKeyGenerator.rows.rsa2048Note'](),
  ),
  typeRow(
    DKIM_KEY_TYPES.RSA_4096,
    m['site.tools.dkimKeyGenerator.rows.rsa4096Rule'](),
    m['site.tools.dkimKeyGenerator.rows.rsa4096Note'](),
  ),
  typeRow(
    DKIM_KEY_TYPES.ED25519,
    m['site.tools.dkimKeyGenerator.rows.ed25519Rule'](),
    m['site.tools.dkimKeyGenerator.rows.ed25519Note'](),
  ),
  typeRow(
    DKIM_KEY_TYPES.RSA_1024,
    m['site.tools.dkimKeyGenerator.rows.rsa1024Rule'](),
    m['site.tools.dkimKeyGenerator.rows.rsa1024Note'](),
  ),
]

export const siteToolDkimTagsHead = (): string[] => [
  m['site.tools.dkimKeyGenerator.tagsHead'](),
  m['site.tools.dkimKeyGenerator.tagsNeeded'](),
  m['site.tools.dkimKeyGenerator.tagsMeaning'](),
]

export const siteToolDkimTagsRows = (): string[][] => {
  const no = m['site.tools.dkimKeyGenerator.tags.no']()
  return [
    [
      'v',
      m['site.tools.dkimKeyGenerator.tags.versionNeeded'](),
      m['site.tools.dkimKeyGenerator.tags.version'](),
    ],
    ['k', no, m['site.tools.dkimKeyGenerator.tags.kind']()],
    [
      'p',
      m['site.tools.dkimKeyGenerator.tags.yes'](),
      m['site.tools.dkimKeyGenerator.tags.key'](),
    ],
    ['h', no, m['site.tools.dkimKeyGenerator.tags.hash']()],
    ['s', no, m['site.tools.dkimKeyGenerator.tags.service']()],
    ['t', no, m['site.tools.dkimKeyGenerator.tags.flags']()],
    ['n', no, m['site.tools.dkimKeyGenerator.tags.note']()],
  ]
}
