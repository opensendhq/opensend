import {
  DASHBOARD_RECIPIENTS_SPACES,
  DASHBOARD_RECIPIENTS_SPLIT,
} from '@/constants/dashboard-composer'
import { bareAddressOf, holdsOneAddress } from '@repo/api/mail-address'
import { EMAIL } from '@repo/ui/constants/lib'
import type { TokenReading } from '@repo/ui/types/interfaces/token-input'

const partsOf = (typed: string): string[] => {
  const parts: string[] = []
  let quoted = false
  let start = 0
  for (let index = 0; index < typed.length; index += 1) {
    const letter = typed.charAt(index)
    if (letter === '"') quoted = !quoted
    else if (!quoted && DASHBOARD_RECIPIENTS_SPLIT.test(letter)) {
      parts.push(typed.slice(start, index))
      start = index + 1
    }
  }
  parts.push(typed.slice(start))
  return parts.map((part) => part.trim()).filter(Boolean)
}

const addressesIn = (part: string): string[] => {
  const words = part.toLowerCase().split(DASHBOARD_RECIPIENTS_SPACES)
  if (words.every((word) => EMAIL.test(word))) return words
  const address = holdsOneAddress(part) ? bareAddressOf(part) : ''
  return EMAIL.test(address) ? [address] : []
}

export const recipientsIn = (typed: string): TokenReading => {
  const values = new Set<string>()
  const rest: string[] = []
  for (const part of partsOf(typed)) {
    const found = addressesIn(part)
    for (const address of found) values.add(address)
    if (found.length === 0) rest.push(part)
  }
  if (values.size === 0) return { values: [], rest: typed }
  return { values: [...values], rest: rest.join(', ') }
}
