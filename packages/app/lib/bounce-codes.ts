import { BOUNCE_CODES, BOUNCE_RECEIVER_ORDER } from '@/constants/bounce-codes'
import { docsTagOf } from '@/lib/docs-tag'
import type { BounceCode } from '@/types/interfaces/bounce-codes'

export const bounceCodeName = ({ reply, enhanced, enhancedLast }: BounceCode): string =>
  [reply, enhanced, enhancedLast ? `to ${enhancedLast}` : null].filter(Boolean).join(' ')

export const bounceCodeLine = ({ page, title, fix }: BounceCode): string => {
  if (!page) return `${title}. ${fix}`
  const tag = docsTagOf(page)
  return `<${tag}>${title}</${tag}>`
}

const numbersOf = ({ reply, enhanced, receiver }: BounceCode): number[] => {
  const numbers = [reply, ...(enhanced?.split('.') ?? [0, 0, 0])].map(Number)
  return [...numbers, BOUNCE_RECEIVER_ORDER.indexOf(receiver)]
}

const byNumber = (one: BounceCode, other: BounceCode): number => {
  const theirs = numbersOf(other)
  const steps = numbersOf(one).map((number, index) => number - (theirs[index] ?? 0))
  return steps.find((step) => step !== 0) ?? 0
}

export const bounceCodesByNumber = (): BounceCode[] => [...BOUNCE_CODES].sort(byNumber)
