import {
  HTML_ENTITIES,
  HTML_ENTITY,
  HTML_ENTITY_BARE_MOST,
  HTML_ESCAPES,
  HTML_LETTER_UNKNOWN,
  HTML_UNSAFE,
  HTML_WINDOWS_FIRST,
  HTML_WINDOWS_LETTERS,
} from '@/constants/html-entities'
import {
  DASHBOARD_CODE_POINT_MAX,
  DASHBOARD_SURROGATE_FIRST,
  DASHBOARD_SURROGATE_LAST,
} from '@repo/api/constants/dashboard-mail-text'

const letterOf = (code: number): string => {
  const windows = HTML_WINDOWS_LETTERS.charAt(code - HTML_WINDOWS_FIRST)
  if (windows) return windows
  const isHalf = code >= DASHBOARD_SURROGATE_FIRST && code <= DASHBOARD_SURROGATE_LAST
  return code > 0 && code <= DASHBOARD_CODE_POINT_MAX && !isHalf
    ? String.fromCodePoint(code)
    : HTML_LETTER_UNKNOWN
}

const bareStart = (name: string): string => {
  for (let end = name.length; end > 1; end -= 1) {
    const code = HTML_ENTITIES.get(name.slice(0, end))
    if (code !== undefined && code <= HTML_ENTITY_BARE_MOST) {
      return String.fromCodePoint(code) + name.slice(end)
    }
  }
  return ''
}

const decoded = (text: string, isText: boolean): string =>
  text.replace(
    HTML_ENTITY,
    (whole: string, decimal?: string, hex?: string, name?: string, end?: string) => {
      if (decimal) return letterOf(Number.parseInt(decimal, 10))
      if (hex) return letterOf(Number.parseInt(hex, 16))
      const code = HTML_ENTITIES.get(name ?? '')
      if (end && code !== undefined) return String.fromCodePoint(code)
      const start = isText && name ? bareStart(name) : ''
      return start ? start + (end ?? '') : whole
    },
  )

export const htmlText = (text: string): string => decoded(text, true)

export const htmlValue = (text: string): string => decoded(text, false)

export const htmlEscaped = (text: string): string =>
  text.replace(HTML_UNSAFE, (letter) => HTML_ESCAPES[letter] ?? letter)
