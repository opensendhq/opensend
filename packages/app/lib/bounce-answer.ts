import { BOUNCE_RECEIVER_NAMES, BOUNCE_RECEIVERS } from '@/constants/bounce-codes'
import { BOUNCE_ANSWER_KINDS } from '@/constants/bounce-decoder'
import {
  BOUNCE_AGAIN_COPY,
  BOUNCE_DECODER_REPLY_STANDARD,
  BOUNCE_DECODER_STANDARD,
} from '@/constants/site-tool-bounce-decoder'
import { SITE_TOOL_FINDING_KINDS } from '@/constants/site-tools'
import { bounceCodeName } from '@/lib/bounce-codes'
import { isTheirsAlone } from '@/lib/bounce-match'
import { bounceReceiverOf } from '@/lib/bounce-server'
import type { BounceAnswer, BounceMeaning } from '@/types/interfaces/bounce-decoder'
import type { BounceDecoderFinding } from '@/types/interfaces/site-tool-bounce-decoder'
import { m } from '@repo/messages/paraglide/messages'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'

const isOneOf = ({ kind }: BounceAnswer): boolean => kind === BOUNCE_ANSWER_KINDS.CHOICES

const meaningOf = (answer: BounceAnswer): BounceMeaning | null =>
  isOneOf(answer) ? null : (answer.codes[0] ?? answer.general)

export const bounceAnswerTitle = (answer: BounceAnswer): string => {
  if (answer.kind === BOUNCE_ANSWER_KINDS.NONE) return m['site.tools.bounceDecoder.noneTitle']()
  const count = answer.codes.length
  return meaningOf(answer)?.title ?? m['site.tools.bounceDecoder.choicesTitle']({ count })
}

export const bounceAnswerMeans = (answer: BounceAnswer): string =>
  answer.kind === BOUNCE_ANSWER_KINDS.NONE
    ? m['site.tools.bounceDecoder.noneLine']()
    : (meaningOf(answer)?.means ?? m['site.tools.bounceDecoder.choicesLine']())

export const bounceAnswerCode = ({ kind, reply, enhanced, codes }: BounceAnswer): string => {
  const own = [reply, enhanced].filter(Boolean).join(' ')
  const [code] = codes
  return own || (kind === BOUNCE_ANSWER_KINDS.KNOWN && code ? bounceCodeName(code) : '')
}

const fixFindings = (answer: BounceAnswer): BounceDecoderFinding[] => {
  const meaning = meaningOf(answer)
  return meaning
    ? [
        {
          id: 'fix',
          kind: SITE_TOOL_FINDING_KINDS.INFO,
          title: m['site.tools.bounceDecoder.fixTitle'](),
          line: meaning.fix,
          page: meaning.page,
        },
      ]
    : []
}

const choiceFindings = (answer: BounceAnswer): BounceDecoderFinding[] =>
  isOneOf(answer)
    ? answer.codes.map(({ id, receiver, title, means, page }) => ({
        id,
        kind: SITE_TOOL_FINDING_KINDS.INFO,
        title,
        line: `${BOUNCE_RECEIVER_NAMES[receiver]}: ${means}`,
        page,
      }))
    : []

const againFindings = ({ again }: BounceAnswer): BounceDecoderFinding[] => {
  if (!again) return []
  const { kind, title, line } = BOUNCE_AGAIN_COPY[again]
  return [{ id: 'again', kind, title: title(), line: line() }]
}

const aroundFindings = ({ around }: BounceAnswer): BounceDecoderFinding[] => {
  if (!around) return []
  const service = BOUNCE_RECEIVER_NAMES[around.receiver]
  return [
    {
      id: 'around',
      kind: SITE_TOOL_FINDING_KINDS.INFO,
      title: m['site.tools.bounceDecoder.aroundTitle']({ service }),
      line: m['site.tools.bounceDecoder.aroundLine']({ service, code: bounceCodeName(around) }),
    },
  ]
}

const aloneFindings = (answer: BounceAnswer): BounceDecoderFinding[] => {
  const { kind, words, server, receiver, codes } = answer
  const [code] = codes
  const isAlone = !words && !server && !receiver && Boolean(answer.reply ?? answer.enhanced)
  const isTheirs = code && code.receiver !== BOUNCE_RECEIVERS.ANY && !isTheirsAlone(code)
  return kind === BOUNCE_ANSWER_KINDS.KNOWN && isAlone && isTheirs
    ? [
        {
          id: 'alone',
          kind: SITE_TOOL_FINDING_KINDS.WARN,
          title: m['site.tools.bounceDecoder.aloneTitle']({
            service: BOUNCE_RECEIVER_NAMES[code.receiver],
          }),
          line: m['site.tools.bounceDecoder.aloneLine'](),
        },
      ]
    : []
}

const wordsFindings = ({ kind }: BounceAnswer): BounceDecoderFinding[] =>
  kind === BOUNCE_ANSWER_KINDS.WORDS
    ? [
        {
          id: 'words',
          kind: SITE_TOOL_FINDING_KINDS.INFO,
          title: m['site.tools.bounceDecoder.wordsTitle'](),
          line: m['site.tools.bounceDecoder.wordsLine'](),
        },
      ]
    : []

const generalFindings = ({ kind, lasting, enhanced }: BounceAnswer): BounceDecoderFinding[] =>
  kind === BOUNCE_ANSWER_KINDS.GENERAL && lasting !== null
    ? [
        {
          id: 'general',
          kind: SITE_TOOL_FINDING_KINDS.WARN,
          title: m['site.tools.bounceDecoder.generalTitle'](),
          line: m['site.tools.bounceDecoder.generalLine']({
            standard: enhanced ? BOUNCE_DECODER_STANDARD : BOUNCE_DECODER_REPLY_STANDARD,
          }),
        },
      ]
    : []

const othersFindings = ({ recipient, recipients }: BounceAnswer): BounceDecoderFinding[] =>
  recipient && recipients > 1
    ? [
        {
          id: 'others',
          kind: SITE_TOOL_FINDING_KINDS.INFO,
          title: m['site.tools.bounceDecoder.othersTitle']({ count: recipients }),
          line: m['site.tools.bounceDecoder.othersLine']({ recipient }),
        },
      ]
    : []

export const bounceAnswerFindings = (answer: BounceAnswer): BounceDecoderFinding[] => [
  ...fixFindings(answer),
  ...againFindings(answer),
  ...choiceFindings(answer),
  ...aroundFindings(answer),
  ...aloneFindings(answer),
  ...wordsFindings(answer),
  ...generalFindings(answer),
  ...othersFindings(answer),
]

const serviceOf = ({ kind, codes, server }: BounceAnswer): string | null => {
  const [code] = codes
  const isTheirs =
    kind === BOUNCE_ANSWER_KINDS.KNOWN && code && code.receiver !== BOUNCE_RECEIVERS.ANY
  const receiver = isTheirs ? code.receiver : bounceReceiverOf(server, '')
  return receiver ? BOUNCE_RECEIVER_NAMES[receiver] : null
}

const withValue = ({ value }: PropertyListItem): boolean => Boolean(value)

export const bounceAnswerRows = (answer: BounceAnswer): PropertyListItem[] => {
  const { reply, enhanced, server, recipient } = answer
  return [
    { id: 'reply', label: m['site.tools.bounceDecoder.reply'](), value: reply, mono: true },
    { id: 'enhanced', label: m['site.tools.bounceDecoder.enhanced'](), value: enhanced, mono: true },
    { id: 'service', label: m['site.tools.bounceDecoder.service'](), value: serviceOf(answer) },
    {
      id: 'server',
      label: m['site.tools.bounceDecoder.server'](),
      value: server,
      mono: true,
      whole: true,
    },
    {
      id: 'recipient',
      label: m['site.tools.bounceDecoder.recipient'](),
      value: recipient,
      mono: true,
      whole: true,
    },
  ].filter(withValue)
}

export const bounceAnswerWords = ({ words }: BounceAnswer): PropertyListItem[] =>
  words
    ? [{ id: 'words', label: m['site.tools.bounceDecoder.words'](), value: words, whole: true }]
    : []
