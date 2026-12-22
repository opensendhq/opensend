import type { Language, Token } from '#ui/types/types/docs'
import { RULES, TOKEN_KINDS } from '#ui/constants/docs'
export const tokenizeLine = (line: string, language: Language): Token[] => {
  const rules = RULES[language]
  if (!rules.length || !line) return line ? [{ text: line, kind: TOKEN_KINDS.PLAIN }] : []

  const tokens: Token[] = []
  let plain = ''
  let rest = line

  const flush = () => {
    if (plain) {
      tokens.push({ text: plain, kind: TOKEN_KINDS.PLAIN })
      plain = ''
    }
  }

  while (rest) {
    let matched = false
    const before = line.slice(0, line.length - rest.length)
    for (const rule of rules) {
      if (rule.after && !rule.after.test(before)) continue
      const m = rule.re.exec(rest)
      if (m && m[0]) {
        flush()
        tokens.push({ text: m[0], kind: rule.kind })
        rest = rest.slice(m[0].length)
        matched = true
        break
      }
    }
    if (!matched) {
      plain += rest[0]
      rest = rest.slice(1)
    }
  }

  flush()
  return tokens
}

export const tokenize = (code: string, language: Language): Token[][] =>
  code.split('\n').map((line) => tokenizeLine(line, language))
