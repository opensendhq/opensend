import {
  BOUNCE_ANY_RECIPIENT,
  BOUNCE_GENERATING,
  BOUNCE_GENERATING_LINES,
  BOUNCE_HEADERS_START,
  BOUNCE_HOST_NAME,
  BOUNCE_HOSTS,
  BOUNCE_LISTED_SERVER,
  BOUNCE_LOOK_AHEAD,
  BOUNCE_MOST_RECIPIENTS,
  BOUNCE_RECIPIENTS,
  BOUNCE_SERVERS,
  BOUNCE_SIGNS,
  BOUNCE_TRAILING_DOTS,
  BOUNCE_WORDS_MOST,
} from '@/constants/bounce-decoder'
import type { BounceRecipient } from '@/types/interfaces/bounce-decoder'
import type { BounceReceiver } from '@/types/types/bounce-codes'

const hostIn = (found: string | undefined): string | null => {
  const host = (found ?? '').toLowerCase().replace(BOUNCE_TRAILING_DOTS, '')
  return BOUNCE_HOST_NAME.test(host) ? host : null
}

const namedServer = (text: string): string | null => {
  for (const pattern of BOUNCE_SERVERS) {
    const host = hostIn(pattern.exec(text)?.[1])
    if (host) return host
  }
  return null
}

const exchangeServer = (text: string): string | null => {
  const generating = BOUNCE_GENERATING.exec(text)
  if (!generating) return null
  const behind = generating.index + generating[0].length
  const lines = text
    .slice(behind, behind + BOUNCE_LOOK_AHEAD)
    .split('\n')
    .slice(1, BOUNCE_GENERATING_LINES)
    .map((line) => line.trim())
  const end = lines.findIndex((line) => line.toLowerCase().startsWith(BOUNCE_HEADERS_START))
  const listed = lines
    .slice(0, end < 0 ? lines.length : end)
    .flatMap((line) => hostIn(BOUNCE_LISTED_SERVER.exec(line)?.[1]) ?? [])
  return listed[0] ?? hostIn(generating[1])
}

export const bounceServer = (text: string, at: number): string | null =>
  namedServer(text.slice(Math.max(0, at - BOUNCE_WORDS_MOST), at + BOUNCE_WORDS_MOST)) ??
  namedServer(text) ??
  exchangeServer(text)

export const bounceReceiverOf = (server: string | null, flat: string): BounceReceiver | null =>
  BOUNCE_HOSTS.find(({ ends }) => server === ends || server?.endsWith(`.${ends}`))?.receiver ??
  BOUNCE_SIGNS.find(({ text }) => flat.includes(text))?.receiver ??
  null

const addressIn = (match: RegExpMatchArray): string =>
  (match[1] ?? match[2] ?? '').replace(BOUNCE_TRAILING_DOTS, '')

export const bounceRecipients = (text: string): BounceRecipient[] => {
  const found: BounceRecipient[] = []
  for (const match of text.matchAll(BOUNCE_RECIPIENTS)) {
    found.push({ at: match.index ?? 0, address: addressIn(match) })
    if (found.length === BOUNCE_MOST_RECIPIENTS) break
  }
  return found
}

export const bounceRecipientAt = (
  recipients: BounceRecipient[],
  at: number,
  words: string,
): string | null =>
  recipients.findLast((recipient) => recipient.at < at)?.address ??
  recipients[0]?.address ??
  BOUNCE_ANY_RECIPIENT.exec(words)?.[1] ??
  null
