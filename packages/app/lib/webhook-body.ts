import {
  WEBHOOK_BEYOND_ASCII,
  WEBHOOK_BODY_CHANGES,
  WEBHOOK_ESCAPE,
  WEBHOOK_FIRST_PRINTABLE,
  WEBHOOK_HEX_WIDTH,
  WEBHOOK_JSON_DEPTH,
  WEBHOOK_JSON_MARKS,
  WEBHOOK_JSON_SPACE,
  WEBHOOK_JSON_STYLES,
  WEBHOOK_LARGE_BODY,
  WEBHOOK_LINE_BREAKS,
  WEBHOOK_MARKUP,
  WEBHOOK_SLASH,
} from '@/constants/webhook-signature'
import { SITE_TOOL_HEX_BASE } from '@/constants/site-tool-bytes'
import type {
  WebhookBody,
  WebhookJsonSpelling,
  WebhookJsonStyle,
} from '@/types/interfaces/webhook-signature'
import type { WebhookBodyChange } from '@/types/types/webhook-signature'

const endOfString = (text: string, start: number): number => {
  let at = start + 1
  while (at < text.length) {
    if (text[at] === '"') return at + 1
    at += text[at] === '\\' ? 2 : 1
  }
  return text.length
}

const endOfWord = (text: string, start: number): number => {
  let at = start + 1
  while (
    at < text.length &&
    !WEBHOOK_JSON_MARKS.includes(text[at] ?? '') &&
    !WEBHOOK_JSON_SPACE.test(text[at] ?? '')
  ) {
    at += 1
  }
  return at
}

const parsedOf = (text: string): unknown => {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

const tokensOf = (text: string): string[] => {
  const tokens: string[] = []
  let at = 0
  while (at < text.length) {
    const char = text[at] ?? ''
    if (WEBHOOK_JSON_SPACE.test(char)) {
      at += 1
      continue
    }
    const end = WEBHOOK_JSON_MARKS.includes(char)
      ? at + 1
      : char === '"'
        ? endOfString(text, at)
        : endOfWord(text, at)
    tokens.push(text.slice(at, end))
    at = end
  }
  return tokens
}

const opens = (token: string | undefined): boolean => token === '{' || token === '['

const closes = (token: string | undefined): boolean => token === '}' || token === ']'

const depthOf = (tokens: string[]): number => {
  let depth = 0
  let deepest = 0
  for (const token of tokens) {
    if (opens(token)) depth += 1
    if (closes(token)) depth -= 1
    deepest = Math.max(deepest, depth)
  }
  return deepest
}

const written = (tokens: string[], { item, pair, indent }: WebhookJsonStyle): string => {
  const out: string[] = []
  let depth = 0
  const line = () => (indent > 0 ? `\n${' '.repeat(indent * depth)}` : '')

  tokens.forEach((token, at) => {
    if (opens(token)) {
      depth += 1
      out.push(token, closes(tokens[at + 1]) ? '' : line())
    } else if (closes(token)) {
      depth -= 1
      out.push(opens(tokens[at - 1]) ? '' : line(), token)
    } else if (token === ',') out.push(item, line())
    else out.push(token === ':' ? pair : token)
  })
  return out.join('')
}

const codeOf = (char: string): string =>
  `\\u${char.charCodeAt(0).toString(SITE_TOOL_HEX_BASE).padStart(WEBHOOK_HEX_WIDTH, '0')}`

const plainOf = (token: string): string =>
  token.replace(WEBHOOK_ESCAPE, (whole: string, rest: string) => {
    if (rest === '/') return rest
    if (rest.length === 1) return whole
    const char = String.fromCharCode(Number.parseInt(rest.slice(1), SITE_TOOL_HEX_BASE))
    const needed = char === '"' || char === '\\' || char.charCodeAt(0) < WEBHOOK_FIRST_PRINTABLE
    return needed ? whole : char
  })

const inCodes = (token: string): string => plainOf(token).replace(WEBHOOK_BEYOND_ASCII, codeOf)

const inSlashes = (token: string): string => plainOf(token).replace(WEBHOOK_SLASH, '\\/')

const spellings: WebhookJsonSpelling[] = [
  { changes: [], write: (token) => token },
  { changes: [WEBHOOK_BODY_CHANGES.CHARACTERS], write: plainOf },
  { changes: [WEBHOOK_BODY_CHANGES.CODES], write: inCodes },
  { changes: [WEBHOOK_BODY_CHANGES.SLASHES], write: inSlashes },
  {
    changes: [WEBHOOK_BODY_CHANGES.SLASHES, WEBHOOK_BODY_CHANGES.CODES],
    write: (token) => inSlashes(token).replace(WEBHOOK_BEYOND_ASCII, codeOf),
  },
  {
    changes: [WEBHOOK_BODY_CHANGES.MARKUP],
    write: (token) => plainOf(token).replace(WEBHOOK_MARKUP, codeOf),
  },
]

const spelled = (tokens: string[], write: (token: string) => string): string[] =>
  tokens.map((token) => (token.startsWith('"') ? write(token) : token))

const inPlace = (text: string, write: (token: string) => string): string => {
  const out: string[] = []
  let at = 0
  while (at < text.length) {
    const quote = text.indexOf('"', at)
    if (quote < 0) break
    const end = endOfString(text, quote)
    out.push(text.slice(at, quote), write(text.slice(quote, end)))
    at = end
  }
  out.push(text.slice(at))
  return out.join('')
}

const rewritten = (parsed: unknown): string => {
  try {
    return JSON.stringify(parsed) ?? ''
  } catch {
    return ''
  }
}

const jsonBodies = (text: string): WebhookBody[] => {
  const parsed = parsedOf(text)
  if (parsed === undefined || parsed === null || typeof parsed !== 'object') return []
  const tokens = tokensOf(text)
  const deep = depthOf(tokens) > WEBHOOK_JSON_DEPTH
  const styles = WEBHOOK_JSON_STYLES.filter(({ indent }) => indent === 0 || !deep)
  const most = text.length > WEBHOOK_LARGE_BODY ? 0 : spellings.length

  return [
    ...spellings.map(({ changes, write }) => ({ text: inPlace(text, write), changes })),
    ...spellings.slice(0, Math.max(most, 1)).flatMap(({ changes, write }) => {
      const words = spelled(tokens, write)
      return styles.map((style) => ({
        text: written(words, style),
        changes: [style.change, ...changes],
      }))
    }),
    { text: rewritten(parsed), changes: [WEBHOOK_BODY_CHANGES.REWRITTEN] },
  ]
}

const changed = (text: string, ...changes: WebhookBodyChange[]): WebhookBody => ({ text, changes })

export const webhookBodiesOf = (text: string): WebhookBody[] => {
  const lines = text.replace(WEBHOOK_LINE_BREAKS, '\r\n')
  const all = [
    changed(text),
    changed(text.trim(), WEBHOOK_BODY_CHANGES.TRIMMED),
    changed(`${text}\n`, WEBHOOK_BODY_CHANGES.LINE),
    changed(lines, WEBHOOK_BODY_CHANGES.RETURNS),
    changed(`${lines}\r\n`, WEBHOOK_BODY_CHANGES.LINE, WEBHOOK_BODY_CHANGES.RETURNS),
    ...jsonBodies(text),
  ].toSorted((one, other) => one.changes.length - other.changes.length)
  const seen = new Set<string>()
  return all.filter((body) => {
    if (seen.has(body.text)) return false
    seen.add(body.text)
    return true
  })
}

export const webhookFieldOf = (text: string, ...path: string[]): string => {
  let value = parsedOf(text)
  for (const key of path) {
    if (!value || typeof value !== 'object') return ''
    value = new Map<string, unknown>(Object.entries(value)).get(key)
  }
  return typeof value === 'string' || typeof value === 'number' ? String(value) : ''
}

export const webhookIsJson = (text: string): boolean => parsedOf(text) !== undefined
