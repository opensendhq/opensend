import { ADMIN_KEYED_MESSAGES } from '@/constants/admin'
import type { AdminRefusal } from '@/types/interfaces/admin'
import { m } from '@repo/messages/paraglide/messages'

const fieldOf = (value: unknown, name: string): unknown =>
  value !== null && typeof value === 'object' ? Reflect.get(value, name) : undefined

export const adminKeyedText = (key: unknown): string | null => {
  if (typeof key !== 'string') return null
  const message = Object.hasOwn(ADMIN_KEYED_MESSAGES, key) ? ADMIN_KEYED_MESSAGES[key] : undefined
  return message ? message() : null
}

export const adminRefusalOf = (body: unknown): AdminRefusal | null => {
  const error = fieldOf(body, 'error')
  const code = fieldOf(error, 'code')
  if (typeof code !== 'string') return null
  const field = fieldOf(error, 'field')
  return {
    code,
    text: adminKeyedText(fieldOf(error, 'messageKey')) ?? m['errors.admin.failed'](),
    field: typeof field === 'string' ? field : '',
  }
}
