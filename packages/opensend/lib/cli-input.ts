import {
  OPENSEND_FALSE,
  OPENSEND_FIELD_KINDS,
  OPENSEND_HELP_FLAG,
  OPENSEND_JSON_FLAG,
  OPENSEND_JSON_INVALID,
  OPENSEND_JSON_OBJECT,
  OPENSEND_LIST_SEPARATOR,
  OPENSEND_TRUE,
  opensendFlagNeedsValue,
  opensendFlagNotJson,
  opensendFlagNotNumber,
  opensendFlagNotSwitch,
  opensendUnknownFlag,
} from '#opensend/constants/cli'
import { OPENSEND_ERROR_CODES } from '#opensend/constants/client'
import { kebabOf } from '#opensend/lib/cli-args'
import { OpenSendError } from '#opensend/lib/errors'
import type { OpenSendInputField } from '#opensend/types/interfaces/cli'

const wrong = (message: string): OpenSendError =>
  new OpenSendError(message, {
    status: null,
    code: OPENSEND_ERROR_CODES.MISSING_PARAMETER,
    type: null,
    requestId: null,
  })

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const baseOf = (given: string[] | undefined): Record<string, unknown> => {
  const text = given?.at(-1)
  if (text === undefined) return {}
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw wrong(OPENSEND_JSON_INVALID)
  }
  if (!isRecord(parsed)) throw wrong(OPENSEND_JSON_OBJECT)
  return parsed
}

const valueOf = (field: OpenSendInputField, values: string[]): unknown => {
  const flag = kebabOf(field.name)
  const last = values.at(-1)
  if (field.kind === OPENSEND_FIELD_KINDS.FLAG) {
    if (last === undefined || last === OPENSEND_TRUE) return true
    if (last === OPENSEND_FALSE) return false
    throw wrong(opensendFlagNotSwitch(flag))
  }
  if (last === undefined) throw wrong(opensendFlagNeedsValue(flag))
  if (field.kind === OPENSEND_FIELD_KINDS.NUMBER) {
    const number = Number(last)
    if (last.trim() === '' || Number.isNaN(number)) throw wrong(opensendFlagNotNumber(flag))
    return number
  }
  if (field.kind === OPENSEND_FIELD_KINDS.LIST) {
    return values
      .flatMap((value) => value.split(OPENSEND_LIST_SEPARATOR))
      .map((value) => value.trim())
      .filter(Boolean)
  }
  if (field.kind === OPENSEND_FIELD_KINDS.JSON) {
    try {
      return JSON.parse(last) as unknown
    } catch {
      throw wrong(opensendFlagNotJson(flag))
    }
  }
  return last
}

export const inputOf = (
  command: string,
  fields: readonly OpenSendInputField[],
  flags: Record<string, string[]>,
): Record<string, unknown> => {
  const input = baseOf(flags[OPENSEND_JSON_FLAG])
  for (const [name, values] of Object.entries(flags)) {
    if (name === OPENSEND_JSON_FLAG || name === OPENSEND_HELP_FLAG) continue
    const field = fields.find((candidate) => candidate.name === name)
    if (!field) throw wrong(opensendUnknownFlag(kebabOf(name), command))
    input[name] = valueOf(field, values)
  }
  return input
}
