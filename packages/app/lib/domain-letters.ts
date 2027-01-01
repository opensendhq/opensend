import {
  DOMAIN_CODED_START,
  DOMAIN_CODE_BREAK,
  DOMAIN_LATIN,
  DOMAIN_NOT_LATIN,
  DOMAIN_PLAIN,
  PUNYCODE_BASE,
  PUNYCODE_BIAS,
  PUNYCODE_DAMP,
  PUNYCODE_FIRST,
  PUNYCODE_LEAST,
  PUNYCODE_LETTERS_MOST,
  PUNYCODE_MOST,
  PUNYCODE_RANGE,
  PUNYCODE_SKEW,
} from '@/constants/domain-letters'
import { DASHBOARD_CODE_POINT_MAX } from '@repo/api/constants/dashboard-mail-text'
import type { EmlDomainLetters } from '@/types/interfaces/eml'
import { emlOneLine } from '@/lib/eml-words'

const digitOf = (letter: string): number => {
  const digit = Number.parseInt(letter, PUNYCODE_BASE)
  if (Number.isNaN(digit)) return PUNYCODE_BASE
  return digit < 10 ? digit + PUNYCODE_MOST : digit - 10
}

const nextBias = (delta: number, points: number, isFirst: boolean): number => {
  let left = Math.floor(delta / (isFirst ? PUNYCODE_DAMP : 2))
  left += Math.floor(left / points)
  let steps = 0
  while (left > (PUNYCODE_RANGE * PUNYCODE_MOST) / 2) {
    left = Math.floor(left / PUNYCODE_RANGE)
    steps += PUNYCODE_BASE
  }
  return steps + Math.floor((PUNYCODE_BASE * left) / (left + PUNYCODE_SKEW))
}

export const punycodeLetters = (text: string): string | null => {
  if (text.length > PUNYCODE_LETTERS_MOST) return null
  const split = text.lastIndexOf(DOMAIN_CODE_BREAK)
  const out = split > 0 ? Array.from(text.slice(0, split)) : []
  let at = split > 0 ? split + 1 : 0
  let code = PUNYCODE_FIRST
  let place = 0
  let bias = PUNYCODE_BIAS
  while (at < text.length) {
    const before = place
    let weight = 1
    for (let step = PUNYCODE_BASE; ; step += PUNYCODE_BASE) {
      const digit = digitOf(text[at] ?? '')
      if (at >= text.length || digit >= PUNYCODE_BASE) return null
      at += 1
      place += digit * weight
      const least = Math.min(PUNYCODE_MOST, Math.max(PUNYCODE_LEAST, step - bias))
      if (digit < least) break
      weight *= PUNYCODE_BASE - least
    }
    const size = out.length + 1
    bias = nextBias(place - before, size, before === 0)
    code += Math.floor(place / size)
    if (code > DASHBOARD_CODE_POINT_MAX) return null
    place %= size
    out.splice(place, 0, String.fromCodePoint(code))
    place += 1
  }
  return out.join('')
}

const labelLetters = (label: string): string =>
  label.toLowerCase().startsWith(DOMAIN_CODED_START)
    ? (punycodeLetters(label.slice(DOMAIN_CODED_START.length)) ?? label)
    : label

export const domainLetters = (written: string): EmlDomainLetters => {
  const domain = emlOneLine(written.split('.').map(labelLetters).join('.'))
  return {
    domain,
    isForeign: !DOMAIN_PLAIN.test(domain),
    isMixed: DOMAIN_LATIN.test(domain) && DOMAIN_NOT_LATIN.test(domain),
  }
}
