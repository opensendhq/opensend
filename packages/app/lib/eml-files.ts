import {
  EML_ENDING,
  EML_ENDING_UNKNOWN,
  EML_GMAIL_BLOCKED,
  EML_MESSAGE_ENDING,
  EML_NAME_END,
  EML_NAME_LETTERS,
  EML_NAME_LOOKED,
  EML_NAME_MOST,
  EML_NAME_RESERVED,
  EML_NAME_START,
  EML_OUTLOOK_BLOCKED,
  EML_PAGE_ENDINGS,
  EML_PATH_BREAK,
  EML_TRUSTED_ENDINGS,
  EML_TYPE_ENDINGS,
} from '@/constants/eml-files'
import {
  EML_HIDDEN_LETTERS,
  EML_MESSAGE_TYPES,
  EML_PROGRAM_MARK,
  EML_PROGRAM_POINTER,
  EML_PROGRAM_SIGN,
  EML_REVERSING_LETTERS,
  EML_RISKS,
} from '@/constants/eml'
import { startsWithBytes } from '@/lib/eml-bytes'
import type { EmlRisk } from '@/types/types/eml'

export const emlEnding = (name: string): string => {
  const at = name.lastIndexOf('.')
  const ending = at > 0 ? name.slice(at + 1).toLowerCase() : ''
  return EML_ENDING.test(ending) ? ending : ''
}

const withoutEnd = (name: string): string => {
  let end = name.length
  while (end > 0 && EML_NAME_END.test(name[end - 1] ?? '')) end -= 1
  return name.slice(0, end)
}

const shortened = (name: string): string => {
  const letters = [...name]
  if (letters.length <= EML_NAME_MOST) return name
  const ending = emlEnding(name)
  const kept = letters.slice(0, EML_NAME_MOST - ending.length - 1).join('')
  return ending ? `${withoutEnd(kept)}.${ending}` : kept
}

export const emlCleanName = (given: string): string => {
  const last = given.slice(-EML_NAME_LOOKED).split(EML_PATH_BREAK).at(-1) ?? ''
  const plain = last
    .replace(EML_HIDDEN_LETTERS, '')
    .replace(EML_NAME_LETTERS, '_')
    .replace(EML_NAME_START, '')
  const name = shortened(withoutEnd(plain.replaceAll('\n', ' ').replaceAll('\t', ' ')))
  return EML_NAME_RESERVED.test(name) ? `_${name}` : name
}

export const emlPartName = (type: string, id: string): string =>
  `part-${id}.${EML_TYPE_ENDINGS.get(type) ?? EML_ENDING_UNKNOWN}`

export const emlMessageName = (subject: string): string => {
  const words = subject.slice(0, EML_NAME_LOOKED).split(EML_PATH_BREAK).join('-')
  const name = emlCleanName(words)
  return name && `${name}${EML_MESSAGE_ENDING}`
}

const isProgram = (bytes: Uint8Array): boolean => {
  if (!startsWithBytes(bytes, EML_PROGRAM_MARK)) return false
  const at =
    (bytes[EML_PROGRAM_POINTER] ?? 0) +
    (bytes[EML_PROGRAM_POINTER + 1] ?? 0) * 0x100 +
    (bytes[EML_PROGRAM_POINTER + 2] ?? 0) * 0x10000
  return startsWithBytes(bytes, EML_PROGRAM_SIGN, at)
}

export const isEmlBlocked = (ending: string): boolean =>
  EML_GMAIL_BLOCKED.has(ending) || EML_OUTLOOK_BLOCKED.has(ending)

export const emlRisks = (
  given: string,
  name: string,
  type: string,
  bytes: Uint8Array,
): EmlRisk[] => {
  const ending = emlEnding(name)
  const before = emlEnding(name.slice(0, name.length - ending.length - 1))
  const isPage = EML_PAGE_ENDINGS.has(ending)
  const isBlocked = isEmlBlocked(ending)
  return [
    ...(EML_REVERSING_LETTERS.test(given) ? [EML_RISKS.REVERSED] : []),
    ...((isPage || isBlocked) && EML_TRUSTED_ENDINGS.has(before) ? [EML_RISKS.DOUBLE] : []),
    ...(isBlocked ? [EML_RISKS.BLOCKED] : []),
    ...(isPage && !EML_MESSAGE_TYPES.includes(type) ? [EML_RISKS.PAGE] : []),
    ...(isProgram(bytes) ? [EML_RISKS.PROGRAM] : []),
  ]
}
