import {
  OPENSEND_DASHED,
  OPENSEND_FLAG_EQUALS,
  OPENSEND_FLAG_MARK,
  OPENSEND_UPPER,
} from '#opensend/constants/cli'
import type { OpenSendParsedArgs } from '#opensend/types/interfaces/cli'

export const kebabOf = (name: string): string =>
  name.replace(OPENSEND_UPPER, (letter) => `-${letter.toLowerCase()}`)

export const camelOf = (name: string): string =>
  name.replace(OPENSEND_DASHED, (_whole: string, letter: string) => letter.toUpperCase())

export const parsedArgs = (argv: readonly string[]): OpenSendParsedArgs => {
  const words: string[] = []
  const flags: Record<string, string[]> = {}
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index] ?? ''
    if (!token.startsWith(OPENSEND_FLAG_MARK)) {
      words.push(token)
      continue
    }
    const text = token.slice(OPENSEND_FLAG_MARK.length)
    const cut = text.indexOf(OPENSEND_FLAG_EQUALS)
    const name = camelOf(cut < 0 ? text : text.slice(0, cut))
    const held = flags[name] ?? []
    flags[name] = held
    if (cut >= 0) {
      held.push(text.slice(cut + 1))
      continue
    }
    const next = argv[index + 1]
    if (next === undefined || next.startsWith(OPENSEND_FLAG_MARK)) continue
    held.push(next)
    index += 1
  }
  return { words, flags }
}
