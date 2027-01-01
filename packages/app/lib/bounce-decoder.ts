import { BOUNCE_CODES, BOUNCE_RECEIVERS } from '@/constants/bounce-codes'
import {
  BOUNCE_ACCEPTED_CLASS,
  BOUNCE_ANSWER_KINDS,
  BOUNCE_COPY_MARKS,
  BOUNCE_DELAYED,
  BOUNCE_EXPIRED_DETAIL,
  BOUNCE_INNER,
  BOUNCE_LETTERS,
  BOUNCE_LOOK_AHEAD,
  BOUNCE_NO_SUBJECT,
  BOUNCE_SENTENCE_LETTERS,
  BOUNCE_SIGN_IN_DETAILS,
  BOUNCE_SIGN_IN_REPLIES,
  BOUNCE_VAGUE_DETAILS,
  BOUNCE_WEIGHTS,
  BOUNCE_WRAPPERS,
} from '@/constants/bounce-decoder'
import { BOUNCE_EVENTS } from '@/constants/bounce-events'
import {
  BOUNCE_ACCEPTED,
  BOUNCE_CLASSES,
  BOUNCE_DETAILS,
  BOUNCE_REPLIES,
  BOUNCE_SUBJECTS,
} from '@/constants/bounce-meanings'
import { BOUNCE_LATE, BOUNCE_WORD_MEANINGS } from '@/constants/bounce-phrases'
import { bounceAgain, bounceClassOf, bounceGaveUp, bounceLasting } from '@/lib/bounce-again'
import { bounceFinds, bounceMainFind } from '@/lib/bounce-finds'
import {
  bounceCodeMatches,
  bouncePhrase,
  bounceTextMatch,
  isOwnCode,
} from '@/lib/bounce-match'
import {
  bounceReceiverOf,
  bounceRecipientAt,
  bounceRecipients,
  bounceServer,
} from '@/lib/bounce-server'
import {
  bounceFlat,
  bounceMasked,
  bounceShownWords,
  bounceText,
  bounceWords,
} from '@/lib/bounce-text'
import type { BounceCode } from '@/types/interfaces/bounce-codes'
import type {
  BounceAnswer,
  BounceFind,
  BounceMeaning,
  BounceRead,
} from '@/types/interfaces/bounce-decoder'
import type { BounceReceiver } from '@/types/types/bounce-codes'

const detailOf = ({ enhanced }: BounceFind): string => (enhanced ?? '').slice(2)

const isOfSignIn = ({ reply }: BounceFind): boolean => !reply || BOUNCE_SIGN_IN_REPLIES.has(reply)

const detailMeaning = (find: BounceFind): BounceMeaning | undefined => {
  const detail = detailOf(find)
  return BOUNCE_SIGN_IN_DETAILS.has(detail) && !isOfSignIn(find) ? undefined : BOUNCE_DETAILS[detail]
}

const exactMeaning = (find: BounceFind): BounceMeaning | null =>
  BOUNCE_VAGUE_DETAILS.has(detailOf(find)) ? null : (detailMeaning(find) ?? null)

const generalMeaning = (find: BounceFind): BounceMeaning | null => {
  const byReply = BOUNCE_REPLIES[find.reply ?? '']
  const subject = detailOf(find).slice(0, 1)
  const isVague = subject === BOUNCE_NO_SUBJECT || BOUNCE_SIGN_IN_REPLIES.has(find.reply ?? '')
  return (
    detailMeaning(find) ??
    (isVague ? byReply : undefined) ??
    BOUNCE_SUBJECTS[subject] ??
    byReply ??
    BOUNCE_CLASSES[bounceClassOf(find)] ??
    null
  )
}

const isSentence = (words: string | null): boolean =>
  (words?.match(BOUNCE_LETTERS)?.length ?? 0) >= BOUNCE_SENTENCE_LETTERS

const known = (held: BounceRead, codes: BounceCode[]): BounceRead => ({
  ...held,
  kind: BOUNCE_ANSWER_KINDS.KNOWN,
  codes,
})

const byPhrase = (scope: string, held: BounceRead, codes: BounceCode[]): BounceRead | null => {
  const phrase = bouncePhrase(scope, Boolean(held.main?.reply))
  const code = BOUNCE_CODES.find(({ id }) => id === phrase?.code)
  if (code) {
    const isSame = codes.some(({ title }) => title === code.title)
    return isSame ? known(held, [code]) : { ...known(held, [code]), kind: BOUNCE_ANSWER_KINDS.WORDS }
  }
  const key = phrase?.meaning ?? ''
  const general = BOUNCE_WORD_MEANINGS[key] ?? BOUNCE_DETAILS[key]
  if (!general) return null
  const isSame = held.main && general === exactMeaning(held.main)
  const kind = isSame ? BOUNCE_ANSWER_KINDS.GENERAL : BOUNCE_ANSWER_KINDS.WORDS
  return { ...held, kind, general }
}

const isPlain = ({ receiver, enhanced }: BounceCode): boolean =>
  receiver !== BOUNCE_RECEIVERS.ANY &&
  !BOUNCE_WRAPPERS.has(enhanced ?? '') &&
  !BOUNCE_VAGUE_DETAILS.has((enhanced ?? '').slice(2))

const byCode = (
  held: BounceRead,
  text: string,
  receiver: BounceReceiver | null,
): BounceRead | null => {
  const sentence = isSentence(held.words)
  const codes = held.main ? bounceCodeMatches(held.main, receiver) : []
  const isOne = codes.length === 1
  const isOwn = isOne && codes.every((code) => isOwnCode(code, held.main?.reply ?? null, receiver))
  if (isOwn && (!sentence || codes.every(isPlain))) return known(held, codes)
  const words = byPhrase(sentence ? (held.words ?? '') : text, held, codes)
  if (words) return words
  if (isOwn || (isOne && !sentence)) return known(held, codes)
  return codes.length > 1 && !sentence
    ? { ...held, kind: BOUNCE_ANSWER_KINDS.CHOICES, codes }
    : null
}

const byEvent = (held: BounceRead, text: string): BounceRead => {
  const flat = bounceFlat(text)
  const event = BOUNCE_EVENTS.find(({ types }) => types.some((type) => flat.includes(type)))
  return event ? { ...held, kind: BOUNCE_ANSWER_KINDS.EVENT, general: event.meaning } : held
}

const readBounce = (text: string, receiver: BounceReceiver | null): BounceRead => {
  const finds = bounceFinds(text)
  const main = bounceMainFind(finds)
  const words = bounceWords(text, finds, main)
  const held = { kind: BOUNCE_ANSWER_KINDS.NONE, main, words, codes: [], general: null }
  if (main && bounceClassOf(main) === BOUNCE_ACCEPTED_CLASS) {
    return { ...held, kind: BOUNCE_ANSWER_KINDS.GENERAL, general: BOUNCE_ACCEPTED }
  }
  if (main && detailOf(main) === BOUNCE_EXPIRED_DETAIL && BOUNCE_DELAYED.test(text)) {
    return { ...held, kind: BOUNCE_ANSWER_KINDS.WORDS, general: BOUNCE_LATE }
  }
  const event = main || words ? held : byEvent(held, text)
  if (event.general) return event
  const sentence = isSentence(words)
  const scope = sentence ? [main?.reply, main?.enhanced, words].filter(Boolean).join(' ') : text
  const said = bounceTextMatch(scope, main, receiver)
  if (said) return known(held, [said])
  const coded = byCode(held, text, receiver)
  if (coded) return coded
  const elsewhere = sentence ? bounceTextMatch(text, main, receiver, true) : null
  if (elsewhere) return known(held, [elsewhere])
  const general = main ? generalMeaning(main) : null
  return general
    ? { ...held, kind: BOUNCE_ANSWER_KINDS.GENERAL, general }
    : byEvent(held, text)
}

const innerOf = (text: string, main: BounceFind | null): string | null => {
  if (!main?.enhanced || !BOUNCE_WRAPPERS.has(main.enhanced)) return null
  const behind = text.slice(main.end, main.end + BOUNCE_LOOK_AHEAD)
  const arrow = BOUNCE_INNER.exec(behind)
  return arrow ? behind.slice(arrow.index + arrow[0].length) : null
}

const answerOf = (text: string): BounceAnswer => {
  const at = bounceMainFind(bounceFinds(text))?.at ?? text.length
  const server = bounceServer(text, at)
  const receiver = bounceReceiverOf(server, bounceFlat(text))
  const outer = readBounce(text, receiver)
  const inner = innerOf(text, outer.main)
  const within = inner ? readBounce(inner, null) : null
  const shown = within?.main ? within : outer
  const { kind, main, words, codes, general } = shown
  const recipients = bounceRecipients(text)
  const recipient = bounceRecipientAt(recipients, at, words ?? '')

  return {
    kind,
    reply: main?.reply ?? null,
    enhanced: main?.enhanced ?? null,
    words: words ? bounceShownWords(words) : null,
    server,
    receiver,
    recipient: recipient ? bounceMasked(recipient) : null,
    recipients: new Set(recipients.map(({ address }) => address.toLowerCase())).size,
    lasting: bounceLasting(shown, text),
    gaveUp: bounceGaveUp(text),
    again: bounceAgain(shown, text),
    codes,
    general,
    around:
      shown === outer
        ? null
        : (BOUNCE_CODES.find(({ enhanced }) => enhanced === outer.main?.enhanced) ?? null),
  }
}

const isFirm = ({ kind, main }: BounceRead): boolean =>
  kind === BOUNCE_ANSWER_KINDS.KNOWN ||
  kind === BOUNCE_ANSWER_KINDS.WORDS ||
  (main?.weight ?? 0) >= BOUNCE_WEIGHTS.ENHANCED_NAMED

const partToRead = (text: string): string => {
  const copy = BOUNCE_COPY_MARKS.exec(text)
  if (!copy) return text
  const before = text.slice(0, copy.index)
  return isFirm(readBounce(before, null)) ? before : text
}

export const decodeBounce = (given: string): BounceAnswer | null => {
  const text = bounceText(given)
  return text ? answerOf(partToRead(text)) : null
}
