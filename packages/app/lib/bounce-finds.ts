import {
  BOUNCE_ACCEPTED_CLASS,
  BOUNCE_ENHANCED,
  BOUNCE_HYPHEN_BEFORE,
  BOUNCE_JOINED_AFTER,
  BOUNCE_JOINED_BEFORE,
  BOUNCE_LINE_BEFORE,
  BOUNCE_LOOK_BACK,
  BOUNCE_NAMED_BEFORE,
  BOUNCE_PAIR,
  BOUNCE_REPLY,
  BOUNCE_REPLY_AFTER,
  BOUNCE_REPLY_CODES,
  BOUNCE_SERVER_BEFORE,
  BOUNCE_SHORT_TEXT,
  BOUNCE_TALKS,
  BOUNCE_UNDEFINED_ENDING,
  BOUNCE_UNIT_AFTER,
  BOUNCE_WEIGHTS,
  BOUNCE_WORDS_MOST,
} from '@/constants/bounce-decoder'
import type { BounceFind } from '@/types/interfaces/bounce-decoder'

const before = (text: string, at: number): string =>
  text.slice(Math.max(0, at - BOUNCE_LOOK_BACK), at)

const stands = (text: string, at: number, end: number): boolean =>
  !BOUNCE_JOINED_BEFORE.test(text.slice(Math.max(0, at - 1), at)) &&
  !BOUNCE_JOINED_AFTER.test(text.slice(end, end + 2))

const isNamed = (text: string, at: number): boolean => BOUNCE_NAMED_BEFORE.test(before(text, at))

const pairWeight = (text: string, at: number, enhanced: string): number => {
  if (enhanced.endsWith(BOUNCE_UNDEFINED_ENDING)) return BOUNCE_WEIGHTS.PAIR_VAGUE
  return isNamed(text, at) ? BOUNCE_WEIGHTS.PAIR_NAMED : BOUNCE_WEIGHTS.PAIR
}

const pairsIn = (text: string): BounceFind[] =>
  [...text.matchAll(BOUNCE_PAIR)].flatMap((match) => {
    const [whole, reply = '', enhanced = ''] = match
    const at = match.index
    const end = at + whole.length
    if (!stands(text, at, end)) return []
    return [{ at, end, reply, enhanced, weight: pairWeight(text, at, enhanced) }]
  })

const followsHyphen = (text: string, at: number): boolean =>
  BOUNCE_HYPHEN_BEFORE.test(text.slice(Math.max(0, at - 1), at))

const enhancedWeight = (text: string, at: number): number | null => {
  if (isNamed(text, at)) return BOUNCE_WEIGHTS.ENHANCED_NAMED
  const isPlain = text.length <= BOUNCE_SHORT_TEXT || BOUNCE_LINE_BEFORE.test(before(text, at))
  return isPlain ? BOUNCE_WEIGHTS.ENHANCED : null
}

const enhancedIn = (text: string, taken: ReadonlySet<number>): BounceFind[] =>
  [...text.matchAll(BOUNCE_ENHANCED)].flatMap((match) => {
    const [enhanced] = match
    const at = match.index
    const end = at + enhanced.length
    if (taken.has(end) || followsHyphen(text, at) || !stands(text, at, end)) return []
    const weight = enhancedWeight(text, at)
    return weight ? [{ at, end, reply: null, enhanced, weight }] : []
  })

const isReply = (text: string, reply: string, at: number): boolean => {
  const end = at + reply.length
  const after = text.slice(end, end + BOUNCE_LOOK_BACK)
  return (
    stands(text, at, end) &&
    BOUNCE_REPLY_AFTER.test(after) &&
    !BOUNCE_UNIT_AFTER.test(after) &&
    (BOUNCE_REPLY_CODES.has(reply) ||
      reply.startsWith(BOUNCE_ACCEPTED_CLASS) ||
      BOUNCE_SERVER_BEFORE.test(before(text, at)))
  )
}

const replyWeight = (text: string, at: number, talks: boolean): number | null => {
  if (isNamed(text, at)) return BOUNCE_WEIGHTS.REPLY_NAMED
  const isShort = text.length <= BOUNCE_SHORT_TEXT
  if ((talks || isShort) && BOUNCE_LINE_BEFORE.test(before(text, at))) {
    return BOUNCE_WEIGHTS.REPLY_FIRST
  }
  return isShort ? BOUNCE_WEIGHTS.REPLY : null
}

const repliesIn = (text: string, taken: ReadonlySet<number>): BounceFind[] => {
  const talks = BOUNCE_TALKS.test(text)
  return [...text.matchAll(BOUNCE_REPLY)].flatMap((match) => {
    const [reply] = match
    const at = match.index
    if (taken.has(at) || !isReply(text, reply, at)) return []
    const weight = replyWeight(text, at, talks)
    return weight ? [{ at, end: at + reply.length, reply, enhanced: null, weight }] : []
  })
}

export const bounceFinds = (text: string): BounceFind[] => {
  const pairs = pairsIn(text)
  return [
    ...pairs,
    ...enhancedIn(text, new Set(pairs.map(({ end }) => end))),
    ...repliesIn(text, new Set(pairs.map(({ at }) => at))),
  ]
}

const isRefusal = ({ reply, enhanced }: BounceFind): boolean =>
  !(reply ?? enhanced ?? '').startsWith(BOUNCE_ACCEPTED_CLASS)

const heaviest = (finds: BounceFind[]): BounceFind | null =>
  finds.reduce<BounceFind | null>(
    (held, find) =>
      !held || find.weight > held.weight || (find.weight === held.weight && find.at < held.at)
        ? find
        : held,
    null,
  )

const isStatusOf = (find: BounceFind, { reply, end }: BounceFind): boolean => {
  const isSameClass = find.enhanced?.[0] === reply?.[0]
  const isBehind = find.at > end && find.at - end <= BOUNCE_WORDS_MOST
  return (
    !find.reply &&
    isSameClass &&
    !find.enhanced?.endsWith(BOUNCE_UNDEFINED_ENDING) &&
    (find.weight === BOUNCE_WEIGHTS.ENHANCED_NAMED || isBehind)
  )
}

export const bounceMainFind = (finds: BounceFind[]): BounceFind | null => {
  const main = heaviest(finds.filter(isRefusal)) ?? heaviest(finds)
  if (!main?.reply || main.enhanced) return main
  return { ...main, enhanced: finds.find((find) => isStatusOf(find, main))?.enhanced ?? null }
}
