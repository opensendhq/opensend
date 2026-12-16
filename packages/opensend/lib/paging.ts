import {
  OPENSEND_ERROR_CODES,
  OPENSEND_METHOD_KEY,
  OPENSEND_NOT_A_LIST,
  OPENSEND_PAGE_FIELDS,
  OPENSEND_PAGE_LIMIT,
} from '#opensend/constants/client'
import { OPENSEND_INPUTS } from '#opensend/constants/inputs.generated'
import { OpenSendError } from '#opensend/lib/errors'
import type { OpenSendPage } from '#opensend/types/interfaces/client'
import type { OpenSendListCall } from '#opensend/types/types/client'

const notAList = (): OpenSendError =>
  new OpenSendError(OPENSEND_NOT_A_LIST, {
    status: null,
    code: OPENSEND_ERROR_CODES.INVALID_OPTION,
    type: null,
    requestId: null,
  })

const fieldsOf = (list: unknown): string[] => {
  const name =
    typeof list === 'function'
      ? (list as unknown as Record<symbol, unknown>)[OPENSEND_METHOD_KEY]
      : undefined
  const fields = typeof name === 'string' ? OPENSEND_INPUTS[name] : undefined
  if (!fields?.some((field) => field.name === OPENSEND_PAGE_FIELDS.LIMIT)) throw notAList()
  return fields.map((field) => field.name)
}

const idOf = (item: unknown): string | null => {
  if (typeof item !== 'object' || item === null || !('id' in item)) return null
  return typeof item.id === 'string' ? item.id : null
}

export async function* each<Input, Item>(
  list: OpenSendListCall<Input, Item>,
  input?: Input,
): AsyncGenerator<Item, void, undefined> {
  const names = fieldsOf(list)
  const asked: Record<string, unknown> = { ...input }
  if (asked[OPENSEND_PAGE_FIELDS.BEFORE] !== undefined) throw notAList()
  asked[OPENSEND_PAGE_FIELDS.LIMIT] ??= OPENSEND_PAGE_LIMIT
  let offset = Number(asked[OPENSEND_PAGE_FIELDS.OFFSET] ?? 0)
  for (;;) {
    const page: OpenSendPage<Item> = await list(asked as Input)
    for (const item of page.data) yield item
    if (page.data.length === 0) return
    if (names.includes(OPENSEND_PAGE_FIELDS.CURSOR)) {
      if (!page.next) return
      asked[OPENSEND_PAGE_FIELDS.CURSOR] = page.next
      continue
    }
    if (page.hasMore === false) return
    const last = idOf(page.data.at(-1))
    if (names.includes(OPENSEND_PAGE_FIELDS.AFTER) && last !== null) {
      asked[OPENSEND_PAGE_FIELDS.AFTER] = last
      delete asked[OPENSEND_PAGE_FIELDS.OFFSET]
      continue
    }
    if (!names.includes(OPENSEND_PAGE_FIELDS.OFFSET)) return
    offset += page.data.length
    asked[OPENSEND_PAGE_FIELDS.OFFSET] = offset
  }
}
