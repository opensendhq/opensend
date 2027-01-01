import type {
  EmlAddress,
  EmlHeader,
  EmlHop,
  EmlMessage,
  EmlMoment,
  EmlResult,
  EmlResults,
} from '@/types/interfaces/eml'
import {
  EML_VIEWER_CLOCK,
  EML_VIEWER_DAY,
  EML_VIEWER_LOCALE,
  EML_VIEWER_PEOPLE_MOST,
} from '@/constants/site-tool-eml-viewer'
import {
  EML_HOUR_MINUTES,
  EML_MINUTE_MILLISECONDS,
  EML_TOOK_STEPS,
} from '@/constants/eml-viewer-times'
import type {
  EmlViewerHeaderRow,
  EmlViewerResultGroup,
} from '@/types/interfaces/site-tool-eml-viewer'
import { EML_METHOD_TEXTS, EML_RESULT_TEXTS } from '@/constants/eml-result-texts'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import { emlCleanName, emlMessageName } from '@/lib/eml-files'
import { EML_MESSAGE_ENDING } from '@/constants/eml-files'
import { emlDecoded, emlOneLine } from '@/lib/eml-words'
import { m } from '@repo/messages/paraglide/messages'
import { emailNumber } from '@/lib/html-email-size'
import { emlResultDomain } from '@/lib/eml-verdict'
import { formatBytes } from '@repo/ui/lib/files'
import { EML_DKIM } from '@/constants/eml'

const personText = ({ name, address }: EmlAddress): string =>
  name && address ? `${name} <${address}>` : name || address

export const emlPeople = (people: EmlAddress[]): string => {
  const shown = people.slice(0, EML_VIEWER_PEOPLE_MOST).map(personText).join(', ')
  return people.length > EML_VIEWER_PEOPLE_MOST
    ? m['site.tools.emlViewer.fields.more']({
        list: shown,
        count: emailNumber(people.length - EML_VIEWER_PEOPLE_MOST),
      })
    : shown
}

const dayText = (at: number): string =>
  new Date(at).toLocaleDateString(EML_VIEWER_LOCALE, EML_VIEWER_DAY)

const clockText = (at: number): string =>
  new Date(at).toLocaleTimeString(EML_VIEWER_LOCALE, EML_VIEWER_CLOCK)

export const emlTime = (at: number): string => `${dayText(at)}, ${clockText(at)}`

const zoneText = (zone: number): string => {
  const minutes = Math.abs(zone)
  const hour = String(Math.floor(minutes / EML_HOUR_MINUTES)).padStart(2, '0')
  const rest = String(minutes % EML_HOUR_MINUTES).padStart(2, '0')
  return `${zone < 0 ? '-' : '+'}${hour}:${rest}`
}

export const emlWhen = ({ at, zone }: EmlMoment): string => {
  if (!zone) return m['site.tools.emlViewer.fields.whenUtc']({ utc: emlTime(at) })
  const local = at + zone * EML_MINUTE_MILLISECONDS
  return m['site.tools.emlViewer.fields.when']({
    local: emlTime(local),
    zone: zoneText(zone),
    utc: dayText(local) === dayText(at) ? clockText(at) : emlTime(at),
  })
}

export const emlDuration = (seconds: number): string => {
  const parts: string[] = []
  let left = Math.round(Math.abs(seconds))
  for (const { size, unit } of EML_TOOK_STEPS) {
    const count = Math.floor(left / size)
    left %= size
    if (count > 0) parts.push(`${emailNumber(count)} ${unit}`)
  }
  return parts.slice(0, 2).join(' ') || m['site.tools.emlViewer.route.instant']()
}

export const emlTook = (took: number): string =>
  took < 0 ? m['site.tools.emlViewer.route.clocks']({ time: emlDuration(took) }) : emlDuration(took)

export const emlRouteLine = (hops: EmlHop[]): string => {
  const count = emailNumber(hops.length)
  const moments = hops.flatMap(({ moment }) => (moment ? [moment.at] : []))
  const took = ((moments.at(-1) ?? 0) - (moments[0] ?? 0)) / 1000
  return moments.length > 1 && took >= 0
    ? m['site.tools.emlViewer.route.line']({ count, time: emlDuration(took) })
    : m['site.tools.emlViewer.route.lineShort']({ count })
}

const domainUnknown = (method: string): string =>
  method === EML_DKIM
    ? m['site.tools.emlViewer.results.someDomain']()
    : m['site.tools.emlViewer.results.senderDomain']()

export const emlResultText = (result: EmlResult): string => {
  const { method, result: word } = result
  const text = EML_RESULT_TEXTS.get(`${method}=${word}`)
  return text
    ? text(emlResultDomain(result) || domainUnknown(method))
    : (EML_METHOD_TEXTS.get(method)?.() ?? '')
}

export const emlResultGroups = (checks: EmlResults[]): EmlViewerResultGroup[] =>
  checks
    .filter(({ results }) => results.length > 0)
    .map(({ server, results }, index) => ({
      id: `${index}-${server}`,
      server,
      rows: results.map((result, place) => ({ id: `${place}-${result.method}`, result })),
    }))

const peopleItem = (id: string, label: string, people: EmlAddress[]): PropertyListItem[] =>
  people.length > 0 ? [{ id, label, value: emlPeople(people), whole: true }] : []

export const emlProperties = (message: EmlMessage): PropertyListItem[] => {
  const { from, sender, moment, messageId, bytes } = message
  const isSent = sender.some(({ address }) => address && address !== from[0]?.address)
  return [
    ...peopleItem('from', m['site.tools.emlViewer.fields.from'](), from),
    ...peopleItem('sender', m['site.tools.emlViewer.fields.sender'](), isSent ? sender : []),
    ...peopleItem('reply-to', m['site.tools.emlViewer.fields.replyTo'](), message.replyTo),
    ...peopleItem('to', m['site.tools.emlViewer.fields.to'](), message.to),
    ...peopleItem('cc', m['site.tools.emlViewer.fields.cc'](), message.cc),
    ...peopleItem('bcc', m['site.tools.emlViewer.fields.bcc'](), message.bcc),
    ...(moment
      ? [
          {
            id: 'date',
            label: m['site.tools.emlViewer.fields.date'](),
            value: emlWhen(moment),
            whole: true,
          },
        ]
      : []),
    {
      id: 'size',
      label: m['site.tools.emlViewer.fields.size'](),
      value: formatBytes(bytes.length),
    },
    ...(messageId
      ? [
          {
            id: 'message-id',
            label: m['site.tools.emlViewer.fields.messageId'](),
            copy: messageId,
            field: true,
          },
        ]
      : []),
  ]
}

export const emlHeaderRows = (headers: EmlHeader[], query: string): EmlViewerHeaderRow[] => {
  const wanted = query.trim().toLowerCase()
  return headers
    .map((header, index) => {
      const written = emlOneLine(header.value)
      const plain = emlOneLine(emlDecoded(header.value))
      return { ...header, value: written, id: String(index), plain: plain === written ? '' : plain }
    })
    .filter(({ key, value, plain }) =>
      [key, value.toLowerCase(), plain.toLowerCase()].some((text) => text.includes(wanted)),
    )
}

export const emlSaveName = (name: string, subject: string): string => {
  const given = emlCleanName(name)
  if (given.toLowerCase().endsWith(EML_MESSAGE_ENDING)) return given
  return given
    ? `${given}${EML_MESSAGE_ENDING}`
    : emlMessageName(subject) || m['site.tools.emlViewer.source.file']()
}
