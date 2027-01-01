import { BOUNCE_CODES, BOUNCE_RECEIVERS } from '@/constants/bounce-codes'
import {
  BOUNCE_FRAGMENT_EDGE,
  BOUNCE_LONG_WORDS,
  BOUNCE_OWN_DETAIL,
  BOUNCE_OWN_MARK,
  BOUNCE_OWN_SHARE,
  BOUNCE_OWN_WORDS,
  BOUNCE_SCORES,
  BOUNCE_SIGN_IN_REPLIES,
  BOUNCE_UNDEFINED_ENDING,
  BOUNCE_VAGUE_ENDING,
  BOUNCE_WORD_CHARACTER,
} from '@/constants/bounce-decoder'
import { BOUNCE_PHRASES } from '@/constants/bounce-phrases'
import { bounceFlat, bounceHaystack } from '@/lib/bounce-text'
import type { BounceCode } from '@/types/interfaces/bounce-codes'
import type {
  BounceFind,
  BounceFragment,
  BounceHaystack,
  BounceMatch,
  BouncePhrase,
} from '@/types/interfaces/bounce-decoder'
import type { BounceReceiver } from '@/types/types/bounce-codes'

const fragmentOf = (text: string): string => bounceFlat(text).replace(BOUNCE_FRAGMENT_EDGE, '')

const bounceFragments = (): BounceFragment[] =>
  BOUNCE_CODES.map((code) => ({ code, texts: code.texts.map(fragmentOf) }))

const detailOf = (enhanced: string): number => Number(enhanced.split('.')[2])

const subjectOf = (enhanced: string): string => enhanced.slice(0, enhanced.lastIndexOf('.'))

const isBetween = (enhanced: string, first: string, last: string): boolean =>
  subjectOf(enhanced) === subjectOf(first) &&
  detailOf(enhanced) >= detailOf(first) &&
  detailOf(enhanced) <= detailOf(last)

const codeScore = (code: BounceCode, enhanced: string): number => {
  if (!code.enhanced) return 0
  const names = [code.enhanced, ...(code.also ?? [])]
  const isSame =
    names.includes(enhanced) ||
    (code.enhancedLast && isBetween(enhanced, code.enhanced, code.enhancedLast))
  if (isSame) return BOUNCE_SCORES.SAME_CODE
  return names.some((name) => name.slice(1) === enhanced.slice(1)) ? BOUNCE_SCORES.SAME_DETAIL : 0
}

const isMicrosoft = (receiver: BounceReceiver | null): boolean =>
  receiver === BOUNCE_RECEIVERS.MICROSOFT || receiver === BOUNCE_RECEIVERS.OUTLOOK

export const isSameReceiver = (one: BounceReceiver, other: BounceReceiver | null): boolean =>
  one === other || (isMicrosoft(one) && isMicrosoft(other))

const receiverScore = (code: BounceCode, receiver: BounceReceiver | null): number => {
  if (code.receiver === BOUNCE_RECEIVERS.ANY) return BOUNCE_SCORES.ANY_RECEIVER
  if (!receiver) return 0
  return isSameReceiver(code.receiver, receiver)
    ? BOUNCE_SCORES.SAME_RECEIVER
    : BOUNCE_SCORES.OTHER_RECEIVER
}

const replyScore = (code: BounceCode, main: BounceFind | null): number => {
  const isSame = code.reply === main?.reply
  const isAsBare = !code.enhanced && !main?.enhanced
  return (isSame ? BOUNCE_SCORES.SAME_REPLY : 0) + (isAsBare ? BOUNCE_SCORES.SAME_SHAPE : 0)
}

const isJoined = (text: string, at: number): boolean =>
  BOUNCE_WORD_CHARACTER.test(text.charAt(at)) && BOUNCE_WORD_CHARACTER.test(text.charAt(at + 1))

const holds = (text: string, fragment: string): boolean => {
  let at = text.indexOf(fragment)
  while (at >= 0) {
    if (!isJoined(text, at - 1) && !isJoined(text, at + fragment.length - 1)) return true
    at = text.indexOf(fragment, at + 1)
  }
  return false
}

const isIn = ({ flat, stripped }: BounceHaystack, fragment: string): boolean =>
  holds(stripped, fragment) || holds(flat, fragment)

const isTelling = (fragment: string, { stripped }: BounceHaystack): boolean =>
  fragment.length >= BOUNCE_OWN_WORDS ||
  BOUNCE_OWN_MARK.test(fragment) ||
  fragment.length >= stripped.length * BOUNCE_OWN_SHARE

const isFromAnyone = (code: BounceCode, receiver: BounceReceiver | null): boolean =>
  code.receiver === BOUNCE_RECEIVERS.ANY || isSameReceiver(code.receiver, receiver)

const longest = (texts: string[]): number => Math.max(0, ...texts.map(({ length }) => length))

const byScore = (one: BounceMatch, other: BounceMatch): number => other.score - one.score

const isVague = (enhanced: string): boolean =>
  !enhanced || enhanced.endsWith(BOUNCE_UNDEFINED_ENDING)

export const bounceTextMatch = (
  text: string,
  main: BounceFind | null,
  receiver: BounceReceiver | null,
  mustFit = false,
): BounceCode | null => {
  const haystack = bounceHaystack(text)
  const enhanced = main?.enhanced ?? ''
  const matches = bounceFragments().flatMap(({ code, texts }) => {
    const isOpen = isFromAnyone(code, receiver)
    const words = longest(
      texts.filter((fragment) => (isOpen || isTelling(fragment, haystack)) && isIn(haystack, fragment)),
    )
    const same = codeScore(code, enhanced)
    const fits = same > 0 || words >= BOUNCE_LONG_WORDS
    const isFree = !mustFit && (!code.enhanced || isVague(enhanced))
    if (words === 0 || !(fits || isFree)) return []
    return [{ code, score: words + same + receiverScore(code, receiver) + replyScore(code, main) }]
  })
  return matches.sort(byScore)[0]?.code ?? null
}

const isSignIn = (reply: string): boolean => BOUNCE_SIGN_IN_REPLIES.has(reply)

const withoutTwins = (codes: BounceCode[]): BounceCode[] =>
  codes.filter(({ title }, index) => codes.findIndex((other) => other.title === title) === index)

const isExact = (
  code: BounceCode,
  { reply, enhanced }: BounceFind,
  receiver: BounceReceiver | null,
): boolean =>
  code.enhanced === enhanced &&
  (reply ? code.reply === reply : isSameReceiver(code.receiver, receiver))

export const bounceCodeMatches = (
  main: BounceFind,
  receiver: BounceReceiver | null,
): BounceCode[] => {
  const { reply, enhanced } = main
  if (!enhanced) return []
  const isLoose = enhanced.endsWith(BOUNCE_VAGUE_ENDING)
  const scored = BOUNCE_CODES.map((code) => ({
    code,
    same: codeScore(code, enhanced),
    score: receiverScore(code, receiver) + replyScore(code, main),
  })).filter(
    ({ code, same }) =>
      same > 0 &&
      (!reply || isSignIn(code.reply) === isSignIn(reply)) &&
      (!isLoose || isExact(code, main, receiver)),
  )
  const closest = Math.max(0, ...scored.map(({ same }) => same))
  const close = scored.filter(({ same }) => same === closest).sort(byScore)
  const theirs = close.filter(({ code }) => !receiver || isSameReceiver(code.receiver, receiver))
  const anyone = close.filter(({ code }) => code.receiver === BOUNCE_RECEIVERS.ANY)
  return withoutTwins((theirs.length > 0 ? theirs : anyone).map(({ code }) => code))
}

export const isTheirsAlone = ({ receiver, enhanced }: BounceCode): boolean =>
  isMicrosoft(receiver) && detailOf(enhanced ?? '') >= BOUNCE_OWN_DETAIL

const hasReply = (code: BounceCode, reply: string | null): boolean => !reply || code.reply === reply

export const isOwnCode = (
  code: BounceCode,
  reply: string | null,
  receiver: BounceReceiver | null,
): boolean =>
  code.receiver === BOUNCE_RECEIVERS.ANY ||
  isTheirsAlone(code) ||
  (isSameReceiver(code.receiver, receiver) && hasReply(code, reply))

export const bouncePhrase = (words: string, isAnswer: boolean): BouncePhrase | null => {
  const flat = bounceFlat(words)
  return (
    BOUNCE_PHRASES.find(
      ({ texts, answered }) =>
        (isAnswer || !answered) && texts.some((text) => flat.includes(text)),
    ) ?? null
  )
}
