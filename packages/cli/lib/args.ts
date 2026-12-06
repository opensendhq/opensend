import {
  CLI_FALSE,
  CLI_FLAG_EQUALS,
  CLI_FLAG_MARK,
  CLI_GLOBAL_SWITCHES,
  CLI_GLOBAL_VALUES,
  CLI_SHORT_FLAGS,
  CLI_SHORT_MARK,
  CLI_STDIN_MARK,
  CLI_TRUE,
} from '#cli/constants/cli'
import { cliFlagNeedsValue, cliUnknownFlag, cliValueIsFlag } from '#cli/constants/cli-copy'
import { usageError } from '#cli/lib/failure'
import { camelOf, fieldsOf, kebabOf } from '#cli/lib/names'
import type { CliFlagSpec, CliParsed } from '#cli/types/interfaces/cli'
import type { CliFlag } from '#cli/types/types/cli'
import { OPENSEND_FIELD_KINDS } from '@open-send/opensend/constants/methods'
import type { OpenSendMethod } from '@open-send/opensend/types/interfaces/client'

const isFlag = (token: string): boolean =>
  token.startsWith(CLI_SHORT_MARK) && token !== CLI_STDIN_MARK

const nameOf = (token: string): string | undefined => {
  if (!token.startsWith(CLI_FLAG_MARK)) return CLI_SHORT_FLAGS[token.slice(CLI_SHORT_MARK.length)]
  const text = token.slice(CLI_FLAG_MARK.length)
  const cut = text.indexOf(CLI_FLAG_EQUALS)
  return camelOf(cut < 0 ? text : text.slice(0, cut))
}

export const specWith = (switches: readonly string[], values: readonly string[]): CliFlagSpec => ({
  switches: [...CLI_GLOBAL_SWITCHES, ...switches],
  values: [...CLI_GLOBAL_VALUES, ...values],
})

export const globalSpec = (): CliFlagSpec => specWith([], [])

export const methodSpecOf = (method: OpenSendMethod): CliFlagSpec => {
  const fields = fieldsOf(method)
  const isSwitch = (kind: string): boolean => kind === OPENSEND_FIELD_KINDS.FLAG
  return specWith(
    fields.filter((field) => isSwitch(field.kind)).map((field) => field.name),
    fields.filter((field) => !isSwitch(field.kind)).map((field) => field.name),
  )
}

export const commandWordsOf = (argv: readonly string[]): string[] => {
  const spec = globalSpec()
  const words: string[] = []
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index] ?? ''
    if (token === CLI_FLAG_MARK) break
    if (!isFlag(token)) {
      words.push(token)
      continue
    }
    const name = nameOf(token)
    if (name === undefined) break
    if (spec.switches.includes(name)) continue
    if (!spec.values.includes(name)) break
    if (!token.includes(CLI_FLAG_EQUALS)) index += 1
  }
  return words
}

export const parsedArgs = (argv: readonly string[], spec: CliFlagSpec): CliParsed => {
  const words: string[] = []
  const flags: Record<string, string[]> = {}
  const unknown: string[] = []
  const add = (name: string, value: string): void => {
    flags[name] = [...(flags[name] ?? []), value]
  }
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index] ?? ''
    if (token === CLI_FLAG_MARK) {
      words.push(...argv.slice(index + 1))
      break
    }
    if (!isFlag(token)) {
      words.push(token)
      continue
    }
    const name = nameOf(token)
    const cut = token.indexOf(CLI_FLAG_EQUALS)
    if (name === undefined || (!spec.switches.includes(name) && !spec.values.includes(name))) {
      unknown.push(cut < 0 ? token : token.slice(0, cut))
      continue
    }
    if (cut >= 0) {
      add(name, token.slice(cut + 1))
      continue
    }
    if (spec.switches.includes(name)) {
      add(name, CLI_TRUE)
      continue
    }
    const next = argv[index + 1]
    if (next === undefined) throw usageError(cliFlagNeedsValue(kebabOf(name)))
    const nextName = isFlag(next) ? nameOf(next) : undefined
    if (nextName !== undefined && (spec.switches.includes(nextName) || spec.values.includes(nextName))) {
      throw usageError(cliValueIsFlag(kebabOf(name), next))
    }
    add(name, next)
    index += 1
  }
  return { words, flags, unknown }
}

export const lastOf = (parsed: CliParsed, flag: CliFlag): string | undefined =>
  parsed.flags[flag]?.at(-1)

export const has = (parsed: CliParsed, flag: CliFlag): boolean => {
  const last = lastOf(parsed, flag)
  return last !== undefined && last !== CLI_FALSE
}

export const checkedArgs = (
  argv: readonly string[],
  spec: CliFlagSpec,
  command: string,
): CliParsed => {
  const parsed = parsedArgs(argv, spec)
  const [first] = parsed.unknown
  if (first !== undefined) throw usageError(cliUnknownFlag(first, command))
  return parsed
}
