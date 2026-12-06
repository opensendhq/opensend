import {
  CLI_ANGLE_CLOSE,
  CLI_ANGLE_OPEN,
  CLI_FALSE,
  CLI_FILE_MARK,
  CLI_FLAGS,
  CLI_LIST_SEPARATOR,
  CLI_METHOD_WORDS,
  CLI_QUOTE,
  CLI_STDIN_MARK,
  CLI_TRUE,
} from '#cli/constants/cli'
import {
  CLI_INPUT_NOT_JSON,
  CLI_INPUT_NOT_OBJECT,
  CLI_NO_STDIN,
  cliFlagNamesFile,
  cliFlagNotJson,
  cliFlagNotNumber,
  cliFlagNotSwitch,
  cliNeedsWord,
  cliTooManyWords,
  cliUnreadable,
} from '#cli/constants/cli-copy'
import { lastOf } from '#cli/lib/args'
import { usageError } from '#cli/lib/failure'
import { commandOf, fieldsOf, kebabOf, paramsOf } from '#cli/lib/names'
import { isRecord } from '#cli/lib/values'
import type { CliIo, CliParsed } from '#cli/types/interfaces/cli'
import { OPENSEND_FIELD_KINDS } from '@open-send/opensend/constants/methods'
import type { OpenSendMethod } from '@open-send/opensend/types/interfaces/client'
import type { OpenSendInputField } from '@open-send/opensend/types/interfaces/methods'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'

const textOf = async (given: string, io: CliIo): Promise<string> => {
  if (given === CLI_STDIN_MARK) {
    if (!io.read) throw usageError(CLI_NO_STDIN)
    return io.read()
  }
  if (!given.startsWith(CLI_FILE_MARK)) return given
  const path = given.slice(CLI_FILE_MARK.length)
  try {
    return await readFile(path, 'utf8')
  } catch {
    throw usageError(cliUnreadable(path))
  }
}

export const wholeInputOf = async (
  io: CliIo,
  parsed: CliParsed,
): Promise<Record<string, unknown>> => {
  const given = lastOf(parsed, CLI_FLAGS.INPUT)
  if (given === undefined) return {}
  const text = await textOf(given, io)
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    throw usageError(CLI_INPUT_NOT_JSON)
  }
  if (!isRecord(value)) throw usageError(CLI_INPUT_NOT_OBJECT)
  return value
}

const listItemsOf = (value: string): string[] => {
  const items: string[] = []
  let current = ''
  let quoted = false
  let depth = 0
  for (const char of value) {
    if (char === CLI_QUOTE) quoted = !quoted
    else if (!quoted && char === CLI_ANGLE_OPEN) depth += 1
    else if (!quoted && char === CLI_ANGLE_CLOSE && depth > 0) depth -= 1
    if (char === CLI_LIST_SEPARATOR && !quoted && depth === 0) {
      items.push(current)
      current = ''
      continue
    }
    current += char
  }
  items.push(current)
  return items
}

const valueOf = (field: OpenSendInputField, values: readonly string[]): unknown => {
  const flag = kebabOf(field.name)
  const last = values.at(-1) ?? ''
  if (field.kind === OPENSEND_FIELD_KINDS.FLAG) {
    if (last === CLI_TRUE) return true
    if (last === CLI_FALSE) return false
    throw usageError(cliFlagNotSwitch(flag))
  }
  if (field.kind === OPENSEND_FIELD_KINDS.NUMBER) {
    const number = Number(last)
    if (last.trim() === '' || Number.isNaN(number)) throw usageError(cliFlagNotNumber(flag))
    return number
  }
  if (field.kind === OPENSEND_FIELD_KINDS.LIST) {
    return values
      .flatMap(listItemsOf)
      .map((value) => value.trim())
      .filter(Boolean)
  }
  if (field.kind === OPENSEND_FIELD_KINDS.JSON) {
    try {
      return JSON.parse(last) as unknown
    } catch {
      throw usageError(cliFlagNotJson(flag))
    }
  }
  const named = last.startsWith(CLI_FILE_MARK) ? last.slice(CLI_FILE_MARK.length) : ''
  if (named && existsSync(named)) throw usageError(cliFlagNamesFile(flag, named))
  return last
}

export const inputOf = async (
  io: CliIo,
  method: OpenSendMethod,
  parsed: CliParsed,
): Promise<Record<string, unknown>> => {
  const input = await wholeInputOf(io, parsed)
  const params = paramsOf(method)
  const open = params.filter((name) => input[name] === undefined && parsed.flags[name] === undefined)
  const given = parsed.words.slice(CLI_METHOD_WORDS)
  const extra = given[open.length]
  if (extra !== undefined) throw usageError(cliTooManyWords(commandOf(method), extra))
  given.forEach((word, index) => {
    const name = open[index]
    if (name !== undefined) input[name] = word
  })
  for (const field of fieldsOf(method)) {
    const values = parsed.flags[field.name]
    if (values !== undefined) input[field.name] = valueOf(field, values)
  }
  const missing = params.find((name) => input[name] === undefined || input[name] === '')
  if (missing !== undefined) throw usageError(cliNeedsWord(commandOf(method), kebabOf(missing)))
  return input
}
