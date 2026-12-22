import {
  NUMBER_BYTES_STEP,
  NUMBER_DATE_LEAD,
  NUMBER_GROUPED_FROM,
  NUMBER_IN_TEXT,
  NUMBER_LEAD,
  NUMBER_SCALE,
  NUMBER_SHORT_SCALES,
  NUMBER_TAIL,
  NUMBER_TIME_TAIL,
} from '#ui/constants/animated-number'
import { BYTE_UNITS } from '#ui/constants/lib'
import type { TextNumber, TextNumbers } from '#ui/types/interfaces/animated-number'
import type { TextAt } from '#ui/types/types/animated-number'
import { getLocale } from '@repo/messages/paraglide/runtime'

const scaleOf = (after: string): number => {
  const [, short, bytes] = NUMBER_SCALE.exec(after) ?? []
  if (short) return NUMBER_SHORT_SCALES[short] ?? 1
  return bytes ? NUMBER_BYTES_STEP ** Math.max(0, BYTE_UNITS.indexOf(bytes)) : 1
}

const isAmount = (before: string, after: string): boolean =>
  NUMBER_LEAD.test(before) &&
  NUMBER_TAIL.test(after) &&
  !NUMBER_DATE_LEAD.test(before) &&
  !NUMBER_TIME_TAIL.test(after)

const textNumbers = (text: string): TextNumbers => {
  const words: string[] = []
  const numbers: TextNumber[] = []
  let read = 0
  for (const { 0: digits, index } of text.matchAll(NUMBER_IN_TEXT)) {
    const end = index + digits.length
    const after = text.slice(end)
    if (!isAmount(text.slice(0, index), after)) continue
    words.push(text.slice(read, index))
    numbers.push({
      text: digits,
      value: Number(digits.replaceAll(',', '')),
      scale: scaleOf(after),
      decimals: digits.split('.')[1]?.length ?? 0,
    })
    read = end
  }
  return { words: [...words, text.slice(read)], numbers }
}

const isPlain = ({ text, value }: TextNumber): boolean =>
  value >= NUMBER_GROUPED_FROM && !text.includes(',')

const moveOf = (from: TextNumber | undefined, to: TextNumber): TextAt | null => {
  if (!from) return null
  const start = (from.value * from.scale) / to.scale
  if (start === to.value) return null
  const format = new Intl.NumberFormat(getLocale(), {
    minimumFractionDigits: to.decimals,
    maximumFractionDigits: to.decimals,
    useGrouping: !isPlain(from) && !isPlain(to),
  })
  return (share) => format.format(start + (to.value - start) * share)
}

export const textBetween = (from: string, to: string): TextAt | null => {
  const earlier = textNumbers(from).numbers
  const { words, numbers } = textNumbers(to)
  const moves = numbers.map((number, index) => moveOf(earlier[index], number))
  if (moves.every((move) => !move)) return null
  return (share) =>
    share >= 1
      ? to
      : words
          .map((word, index) => `${word}${moves[index]?.(share) ?? numbers[index]?.text ?? ''}`)
          .join('')
}
