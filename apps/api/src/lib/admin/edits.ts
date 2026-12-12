import {
  ADMIN_EDIT_BODY_MAX,
  ADMIN_EDIT_TEXT_MAX,
} from '#api/constants/admin-contract'
import { ADMIN_EDIT_SIDES } from '#api/constants/admin-data'
import { DASHBOARD_NAME_MAX } from '#api/constants/dashboard'
import { adminField } from '#api/lib/admin/reads'
import { adminBadInput } from '#api/lib/admin/refusal'
import { z } from 'zod'

const addressShape = z.string().email()

export const adminEditBodyOf = (text: string): unknown => {
  if (text.length > ADMIN_EDIT_BODY_MAX) throw adminBadInput(ADMIN_EDIT_SIDES.BODY)
  try {
    return JSON.parse(text)
  } catch {
    throw adminBadInput(ADMIN_EDIT_SIDES.BODY)
  }
}

export const adminEditSideOf = (
  node: unknown,
  side: string,
  fields: string[],
): Record<string, unknown> => {
  const held = adminField(node, side)
  if (typeof held !== 'object' || held === null || Array.isArray(held)) throw adminBadInput(side)
  const unknown = Object.keys(held).find((name) => !fields.includes(name))
  if (unknown !== undefined) throw adminBadInput(`${side}.${unknown}`)
  return held as Record<string, unknown>
}

export const adminEditText = (held: Record<string, unknown>, side: string, name: string): string => {
  const value = held[name]
  if (typeof value !== 'string' || value.length > ADMIN_EDIT_TEXT_MAX) {
    throw adminBadInput(`${side}.${name}`)
  }
  return value
}

export const adminEditFlag = (held: Record<string, unknown>, side: string, name: string): boolean => {
  const value = held[name]
  if (typeof value !== 'boolean') throw adminBadInput(`${side}.${name}`)
  return value
}

export const adminEditName = (value: string, field: string): string => {
  const name = value.trim()
  if (!name || name.length > DASHBOARD_NAME_MAX) throw adminBadInput(field)
  return name
}

export const adminEditAddress = (
  value: string,
  field: string,
  max: number,
  lowered: boolean,
): string => {
  const trimmed = value.trim()
  const address = lowered ? trimmed.toLowerCase() : trimmed
  if (address.length > max || !addressShape.safeParse(address).success) throw adminBadInput(field)
  return address
}

export const adminChangedFields = <Settings extends object>(
  fields: (keyof Settings)[],
  before: Settings,
  after: Settings,
): (keyof Settings)[] => fields.filter((field) => after[field] !== before[field])

export const adminConflictOf = <Settings extends object>(
  fields: (keyof Settings)[],
  current: Settings,
  before: Settings,
): string => String(fields.find((field) => current[field] !== before[field]) ?? '')
