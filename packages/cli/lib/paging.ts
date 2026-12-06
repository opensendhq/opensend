import {
  CLI_ID_FIELD,
  CLI_PAGE_CURSORS,
  CLI_PAGE_FIELDS,
  CLI_PAGE_LIMIT,
  CLI_PAGE_ORDER,
} from '#cli/constants/cli'
import { fieldsOf } from '#cli/lib/names'
import { isList, isRecord } from '#cli/lib/values'
import type { CliListAnswer } from '#cli/types/interfaces/cli'
import type { CliPageField } from '#cli/types/types/cli'
import type { OpenSendMethod } from '@open-send/sdk/types/interfaces/client'

const nextOf = (
  field: CliPageField,
  page: CliListAnswer,
  offset: number,
): Record<string, unknown> | null => {
  if (field === CLI_PAGE_FIELDS.CURSOR) {
    return typeof page.next === 'string' && page.next ? { [field]: page.next } : null
  }
  if (field === CLI_PAGE_FIELDS.OFFSET) return { [field]: offset }
  const last = page.data.at(-1)
  const id = isRecord(last) ? last[CLI_ID_FIELD] : undefined
  return typeof id === 'string' ? { [field]: id } : null
}

const namesOf = (method: OpenSendMethod): Set<string> =>
  new Set(fieldsOf(method).map((field) => field.name))

export const firstPageOf = (
  method: OpenSendMethod,
  input: Record<string, unknown>,
): Record<string, unknown> =>
  namesOf(method).has(CLI_PAGE_FIELDS.LIMIT) && input[CLI_PAGE_FIELDS.LIMIT] === undefined
    ? { ...input, [CLI_PAGE_FIELDS.LIMIT]: CLI_PAGE_LIMIT }
    : input

export const everyPage = async (
  call: (input: Record<string, unknown>) => Promise<unknown>,
  method: OpenSendMethod,
  input: Record<string, unknown>,
  max: number,
): Promise<unknown> => {
  const names = namesOf(method)
  const field = CLI_PAGE_ORDER.find((candidate) => names.has(candidate))
  const sized = firstPageOf(method, input)
  const first = await call(sized)
  if (field === undefined || !isList(first)) return first
  const base = Object.fromEntries(
    Object.entries(sized).filter(([name]) => !CLI_PAGE_CURSORS.has(name)),
  )
  const given = input[CLI_PAGE_FIELDS.OFFSET]
  const start = typeof given === 'number' ? given : 0
  const data: unknown[] = [...first.data]
  const asked = new Set<string>()
  let page: CliListAnswer = first
  while (page.hasMore === true && page.data.length > 0 && data.length < max) {
    const next = nextOf(field, page, start + data.length)
    const key = JSON.stringify(next)
    if (next === null || asked.has(key)) break
    asked.add(key)
    const answer = await call({ ...base, ...next })
    if (!isList(answer)) break
    data.push(...answer.data)
    page = answer
  }
  const cut = data.length > max
  return {
    ...page,
    data: data.slice(0, max),
    hasMore: page.hasMore === true || cut,
    ...(cut && CLI_PAGE_FIELDS.CURSOR === field ? { next: null } : {}),
  }
}
