import {
  WEBHOOK_CURL_HEADER,
  WEBHOOK_FORMATS,
  WEBHOOK_HEADER_LINE,
  WEBHOOK_LINE_BREAK,
  WEBHOOK_OLD_GITHUB_HEADER,
  WEBHOOK_QUOTED_HEADER,
  WEBHOOK_UNNAMED,
  WEBHOOK_VALUE_END,
  WEBHOOK_VALUE_QUOTES,
} from '@/constants/webhook-signature'
import type { WebhookHeaders } from '@/types/types/webhook-signature'

const nameOf = (written: string): string => {
  const name = written.toLowerCase().replaceAll('_', '-')
  return name.startsWith('http-') ? name.slice('http-'.length) : name
}

const knownNames = new Set(
  [
    WEBHOOK_OLD_GITHUB_HEADER,
    ...WEBHOOK_FORMATS.flatMap(({ signature, time, message }) => [...signature, time, message]),
  ]
    .filter(Boolean)
    .map(nameOf),
)

const valueOf = (written: string): string =>
  written.trim().replace(WEBHOOK_VALUE_END, '').replace(WEBHOOK_VALUE_QUOTES, '').trim()

const textOf = (value: unknown): string => {
  if (typeof value === 'string') return value
  if (typeof value === 'number') return String(value)
  return Array.isArray(value) ? value.map(textOf).filter(Boolean).join(' ') : ''
}

const keep = (held: WebhookHeaders, name: string, value: string) => {
  const key = nameOf(name)
  if (value && !held.get(key)) held.set(key, value)
}

const keepRow = (held: WebhookHeaders, row: unknown): boolean => {
  if (Array.isArray(row) && row.length === 2) {
    keep(held, textOf(row[0]), textOf(row[1]))
    return true
  }
  if (!row || typeof row !== 'object' || Array.isArray(row)) return false
  const named = new Map(Object.entries(row))
  const name = textOf(named.get('name') ?? named.get('key'))
  if (!name) return false
  keep(held, name, textOf(named.get('value')))
  return true
}

const fromList = (held: WebhookHeaders, list: unknown[]) => {
  const rows = list.filter((row) => keepRow(held, row))
  if (rows.length > 0) return
  list.forEach((entry, at) => {
    if (at % 2 === 0) keep(held, textOf(entry), textOf(list[at + 1]))
  })
}

const fromJson = (held: WebhookHeaders, text: string): boolean => {
  try {
    const parsed: unknown = JSON.parse(text)
    if (Array.isArray(parsed)) {
      fromList(held, parsed)
      return true
    }
    if (!parsed || typeof parsed !== 'object') return false
    const inner = new Map(Object.entries(parsed)).get('headers')
    const source = inner && typeof inner === 'object' ? inner : parsed
    if (Array.isArray(source)) fromList(held, source)
    else Object.entries(source).forEach(([name, value]) => keep(held, name, textOf(value)))
    return true
  } catch {
    return false
  }
}

const fromLines = (held: WebhookHeaders, text: string) => {
  const open = { name: '', value: '', waits: false }
  const close = () => {
    if (open.name) keep(held, open.name, valueOf(open.value))
    open.name = ''
  }

  for (const raw of text.split(WEBHOOK_LINE_BREAK)) {
    const line = raw.trim()
    const [, name = '', mark = '', value = ''] = WEBHOOK_HEADER_LINE.exec(line) ?? []
    const alone = nameOf(line.endsWith(':') ? line.slice(0, -1) : line)
    const isHeader = Boolean(name) && (mark !== '=' || name.includes('_') || name.includes('-'))

    if (knownNames.has(alone)) {
      close()
      Object.assign(open, { name: alone, value: '', waits: true })
    } else if (isHeader) {
      close()
      Object.assign(open, { name, value, waits: !value || line.endsWith(',') })
    } else if (open.name && open.waits && line) {
      open.value += line
      open.waits = line.endsWith(',')
    } else close()
  }
  close()
}

export const webhookHeadersOf = (text: string): WebhookHeaders => {
  const held: WebhookHeaders = new Map()
  const given = text.trim()
  if (!given || fromJson(held, given)) return held

  for (const [, , header = ''] of given.matchAll(WEBHOOK_CURL_HEADER)) {
    const [, name = '', , value = ''] = WEBHOOK_HEADER_LINE.exec(header.trim()) ?? []
    if (name) keep(held, name, valueOf(value))
  }
  for (const [, , name = '', , value = ''] of given.matchAll(WEBHOOK_QUOTED_HEADER)) {
    keep(held, name, value.trim())
  }
  fromLines(held, given)
  if (held.size === 0) held.set(WEBHOOK_UNNAMED, given)
  return held
}
