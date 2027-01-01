import {
  BOUNCE_ADDRESS,
  BOUNCE_ANSWER_MARK,
  BOUNCE_ARROW_BEFORE,
  BOUNCE_BARE_PREFIX,
  BOUNCE_BLANKS,
  BOUNCE_BRACKET_CLOSES,
  BOUNCE_CODE_IN_BRACKETS,
  BOUNCE_CODE_PREFIX,
  BOUNCE_CURLY_DOUBLE,
  BOUNCE_CURLY_SINGLE,
  BOUNCE_EDGE_MARKS,
  BOUNCE_ELLIPSIS,
  BOUNCE_ENTITIES,
  BOUNCE_ENTITY,
  BOUNCE_EVENT_SUBJECT,
  BOUNCE_HEX,
  BOUNCE_LAST_WORD,
  BOUNCE_LINE_ENDS,
  BOUNCE_LINE_PREFIX,
  BOUNCE_LINE_TAGS,
  BOUNCE_LONG_HYPHENS,
  BOUNCE_LOOK_AHEAD,
  BOUNCE_LOOK_BACK,
  BOUNCE_MARKUP,
  BOUNCE_MASK,
  BOUNCE_MOST_CHARACTERS,
  BOUNCE_MOST_FINDS,
  BOUNCE_ODD_SPACES,
  BOUNCE_OPEN_LINE,
  BOUNCE_OTHER_HEADERS,
  BOUNCE_PARAGRAPH,
  BOUNCE_QUOTE_MARKS,
  BOUNCE_QUOTED_CHARACTER,
  BOUNCE_QUOTED_DOUBLE,
  BOUNCE_QUOTED_PRINTABLE,
  BOUNCE_QUOTED_SINGLE,
  BOUNCE_QUOTED_SPACE,
  BOUNCE_SHORT_NOT,
  BOUNCE_SHOWN_MOST,
  BOUNCE_SOFT_BREAKS,
  BOUNCE_TAGS,
  BOUNCE_WEIGHTS,
  BOUNCE_WORDS_AFTER,
  BOUNCE_WORDS_END,
  BOUNCE_WORDS_MOST,
  BOUNCE_WORDS_START,
  BOUNCE_WRITTEN_LINE_ENDS,
  BOUNCE_ZERO_WIDTH,
} from '@/constants/bounce-decoder'
import type { BounceFind, BounceHaystack } from '@/types/interfaces/bounce-decoder'

const withoutCoding = (text: string): string => {
  const joined = text.replace(BOUNCE_SOFT_BREAKS, '')
  return BOUNCE_QUOTED_PRINTABLE.test(joined)
    ? joined
        .replace(BOUNCE_QUOTED_SINGLE, "'")
        .replace(BOUNCE_QUOTED_DOUBLE, '"')
        .replace(BOUNCE_QUOTED_SPACE, ' ')
        .replace(BOUNCE_QUOTED_CHARACTER, (_, code: string) =>
          String.fromCharCode(Number.parseInt(code, BOUNCE_HEX)),
        )
    : joined
}

const withoutMarkup = (text: string): string =>
  BOUNCE_MARKUP.test(text)
    ? text
        .replace(BOUNCE_LINE_TAGS, '\n')
        .replace(BOUNCE_TAGS, ' ')
        .replace(BOUNCE_ENTITY, (entity) => BOUNCE_ENTITIES[entity.toLowerCase()] ?? entity)
    : text

const withJoinedAnswers = (text: string): string => {
  const lines: string[] = []
  let isOpen = false
  for (const line of text.split('\n')) {
    const said = isOpen ? line.replace(BOUNCE_ANSWER_MARK, '') : line
    if (isOpen && !said.trim()) continue
    lines.push(said)
    isOpen = BOUNCE_OPEN_LINE.test(line)
  }
  return lines.join('\n')
}

export const bounceText = (given: string): string => {
  const plain = given
    .slice(0, BOUNCE_MOST_CHARACTERS)
    .replace(BOUNCE_LINE_ENDS, '\n')
    .replace(BOUNCE_WRITTEN_LINE_ENDS, '\n')
    .replace(BOUNCE_ZERO_WIDTH, '')
    .replace(BOUNCE_ODD_SPACES, ' ')
    .replace(BOUNCE_CURLY_SINGLE, "'")
    .replace(BOUNCE_CURLY_DOUBLE, '"')
    .replace(BOUNCE_LONG_HYPHENS, '-')
  const readable = withoutMarkup(withoutCoding(plain))
    .replace(BOUNCE_QUOTE_MARKS, '')
    .replace(BOUNCE_OTHER_HEADERS, '')
    .replace(BOUNCE_EVENT_SUBJECT, '')
  return withJoinedAnswers(readable).trim()
}

export const bounceFlat = (text: string): string =>
  text.replace(BOUNCE_BLANKS, ' ').toLowerCase().replace(BOUNCE_SHORT_NOT, ' not')

const withoutPrefixes = (text: string): string =>
  text
    .replace(BOUNCE_LINE_PREFIX, ' ')
    .replace(BOUNCE_BARE_PREFIX, ' ')
    .replace(BOUNCE_BLANKS, ' ')
    .replace(BOUNCE_CODE_PREFIX, ' ')

export const bounceHaystack = (text: string): BounceHaystack => ({
  flat: bounceFlat(text),
  stripped: bounceFlat(withoutPrefixes(text)),
})

export const bounceMasked = (text: string): string =>
  text.replace(
    BOUNCE_ADDRESS,
    (_, name: string, domain: string) => `${name.slice(0, 1)}${BOUNCE_MASK}@${domain}`,
  )

const withoutLoose = (text: string, open: string, close: string): string =>
  text.endsWith(close) && !text.includes(open) ? text.slice(0, -close.length) : text

const sentenceIn = (piece: string): string => {
  const said = withoutPrefixes(piece)
    .replace(BOUNCE_BLANKS, ' ')
    .replace(BOUNCE_WORDS_START, '')
    .replace(BOUNCE_EDGE_MARKS, '')
  return withoutLoose(withoutLoose(said, '(', ')'), '[', ']')
}

const untilEnd = (behind: string): string => {
  const end = BOUNCE_WORDS_END.exec(behind)
  return end ? behind.slice(0, end.index) : behind
}

const isSameCode = (one: BounceFind, other: BounceFind): boolean =>
  one.reply === other.reply && one.enhanced === other.enhanced

const nextAnswerAt = (text: string, finds: BounceFind[], find: BounceFind): number => {
  const most = find.end + BOUNCE_LOOK_AHEAD
  return finds
    .filter(
      (other) =>
        other.at > find.end &&
        other.at < most &&
        other.weight >= BOUNCE_WEIGHTS.REPLY_FIRST &&
        !isSameCode(other, find) &&
        !BOUNCE_ARROW_BEFORE.test(text.slice(Math.max(0, other.at - BOUNCE_LOOK_BACK), other.at)),
    )
    .reduce((first, other) => Math.min(first, other.at), most)
}

const lastParagraph = (before: string): string => before.split(BOUNCE_PARAGRAPH).at(-1) ?? ''

const saidAt = (text: string, finds: BounceFind[], find: BounceFind): string => {
  const before = text.slice(Math.max(0, find.at - BOUNCE_WORDS_MOST), find.at)
  const closes = BOUNCE_BRACKET_CLOSES.test(text.slice(find.end, find.end + BOUNCE_LOOK_BACK))
  return closes && BOUNCE_CODE_IN_BRACKETS.test(before)
    ? sentenceIn(lastParagraph(before).replace(BOUNCE_CODE_IN_BRACKETS, ''))
    : sentenceIn(untilEnd(text.slice(find.end, nextAnswerAt(text, finds, find))))
}

const longer = (one: string, other: string): string => (other.length > one.length ? other : one)

const saidAfter = (text: string, label: RegExp): string => {
  const found = label.exec(text)
  if (!found) return ''
  const at = found.index + found[0].length
  return sentenceIn(untilEnd(text.slice(at, at + BOUNCE_LOOK_AHEAD)))
}

const saidAfterLabel = (text: string): string => {
  for (const label of BOUNCE_WORDS_AFTER) {
    const said = saidAfter(text, label)
    if (said) return said
  }
  return ''
}

export const bounceWords = (
  text: string,
  finds: BounceFind[],
  main: BounceFind | null,
): string | null => {
  const said = finds
    .filter((find) => main && (find.at === main.at || isSameCode(find, main)))
    .slice(0, BOUNCE_MOST_FINDS)
    .map((find) => saidAt(text, finds, find))
    .reduce(longer, '')
  return said || saidAfterLabel(text) || null
}

export const bounceShownWords = (words: string): string => {
  const masked = bounceMasked(words)
  return masked.length <= BOUNCE_SHOWN_MOST
    ? masked
    : `${masked.slice(0, BOUNCE_SHOWN_MOST).replace(BOUNCE_LAST_WORD, '')}${BOUNCE_ELLIPSIS}`
}
