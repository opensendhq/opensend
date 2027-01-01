import { DKIM_KEY_TYPES, DKIM_SERVERS } from '@/constants/dkim-key'
import { DNS_TXT } from '@/constants/dns-names'
import {
  SITE_TOOL_DKIM_MASK,
  SITE_TOOL_DKIM_MASK_LINES,
  SITE_TOOL_DKIM_TYPE_FACES,
} from '@/constants/site-tool-dkim-key-generator'
import { SITE_TOOL_FINDING_KINDS } from '@/constants/site-tools'
import { dkimRsaSelectorBeside } from '@/lib/dkim-key'
import { dnsPieces } from '@/lib/dns-names'
import type { DkimNames } from '@/types/interfaces/dkim-key'
import type { SiteToolDkimMade } from '@/types/interfaces/site-tool-dkim-key-generator'
import type { SiteToolFinding } from '@/types/interfaces/site-tools'
import type { DkimKeyType, DkimServer } from '@/types/types/dkim-key'
import { m } from '@repo/messages/paraglide/messages'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'

const copied = (id: string, label: string, value: string): PropertyListItem => ({
  id,
  label,
  value,
  mono: true,
  copy: value,
})

export const dkimRecordRows = ({ key, names }: SiteToolDkimMade): PropertyListItem[] => [
  {
    id: 'key',
    label: m['site.tools.dkimKeyGenerator.record.key'](),
    value: SITE_TOOL_DKIM_TYPE_FACES[key.type].label(),
  },
  { id: 'type', label: m['site.tools.dkimKeyGenerator.record.type'](), value: DNS_TXT },
  copied(
    'host',
    m['site.tools.dkimKeyGenerator.record.host']({ zone: names.zone }),
    names.host,
  ),
  copied('full', m['site.tools.dkimKeyGenerator.record.full'](), names.full),
  copied('value', m['site.tools.dkimKeyGenerator.record.value'](), key.value),
]

export const dkimFindings = (
  { key, names, count }: SiteToolDkimMade,
  changed: boolean,
): SiteToolFinding[] => {
  const face = SITE_TOOL_DKIM_TYPE_FACES[key.type]
  const findings: SiteToolFinding[] = [
    {
      id: 'checked',
      kind: SITE_TOOL_FINDING_KINDS.GOOD,
      title: m['site.tools.dkimKeyGenerator.findings.checkedTitle'](),
      line: m['site.tools.dkimKeyGenerator.findings.checkedLine'](),
    },
    {
      id: 'type',
      kind: face.kind,
      title: face.title(),
      line: face.note(key.value.length, dnsPieces(key.value).length),
    },
  ]
  if (key.type === DKIM_KEY_TYPES.ED25519) {
    findings.push({
      id: 'alone',
      kind: SITE_TOOL_FINDING_KINDS.INFO,
      title: m['site.tools.dkimKeyGenerator.findings.aloneTitle'](),
      line: m['site.tools.dkimKeyGenerator.findings.aloneLine'](),
    })
  }
  if (count > 1) {
    findings.unshift({
      id: 'again',
      kind: SITE_TOOL_FINDING_KINDS.INFO,
      title: m['site.tools.dkimKeyGenerator.findings.againTitle']({ count }),
      line: m['site.tools.dkimKeyGenerator.findings.againLine'](),
    })
  }
  if (changed) {
    findings.unshift({
      id: 'changed',
      kind: SITE_TOOL_FINDING_KINDS.WARN,
      title: m['site.tools.dkimKeyGenerator.findings.changedTitle'](),
      line: m['site.tools.dkimKeyGenerator.findings.changedLine']({
        key: face.label(),
        full: names.full,
      }),
    })
  }
  return findings
}

export const dkimServerLines = (
  server: DkimServer,
  type: DkimKeyType,
  { domain, selector, zone }: DkimNames,
): string[] => {
  const isEd25519 = type === DKIM_KEY_TYPES.ED25519
  const rsa = dkimRsaSelectorBeside(selector)
  if (server === DKIM_SERVERS.OPENDKIM) {
    return [
      isEd25519
        ? m['site.tools.dkimKeyGenerator.server.opendkimEd25519']({ rsa })
        : m['site.tools.dkimKeyGenerator.server.opendkimRsa'](),
    ]
  }
  if (server === DKIM_SERVERS.NODEMAILER) {
    return isEd25519 ? [] : [m['site.tools.dkimKeyGenerator.server.nodemailerRsa']()]
  }
  return [
    isEd25519
      ? m['site.tools.dkimKeyGenerator.server.rspamdEd25519']({ rsa })
      : m['site.tools.dkimKeyGenerator.server.rspamdRsa'](),
    ...(domain === zone
      ? []
      : [m['site.tools.dkimKeyGenerator.server.rspamdSubdomain']({ domain })]),
  ]
}

export const dkimMasked = (text: string): string => {
  const lines = text.trimEnd().split('\n')
  const mask = Array.from({ length: SITE_TOOL_DKIM_MASK_LINES }, () => SITE_TOOL_DKIM_MASK)
  return lines.length > 1
    ? [lines[0], ...mask, lines.at(-1)].join('\n')
    : SITE_TOOL_DKIM_MASK
}
