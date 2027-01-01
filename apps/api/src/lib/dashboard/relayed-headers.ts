import { DASHBOARD_EMAIL_THREAD_HEADERS } from '#api/constants/dashboard-emails'
import {
  DASHBOARD_HEADER_LINE_BYTES,
  DASHBOARD_HEADER_OWN_STEM,
} from '#api/constants/dashboard-letters'
import type { DashboardHeaderRules } from '#api/types/interfaces/dashboard-letters'

export const headerBytesOf = (text: string): number => new TextEncoder().encode(text).byteLength

const weightiestFirst = (headers: Record<string, string>): string[] => {
  const names = Object.keys(headers)
  const threads = names.filter((name) =>
    DASHBOARD_EMAIL_THREAD_HEADERS.includes(name.toLowerCase()),
  )
  const owned = names.filter((name) => name.toLowerCase().startsWith(DASHBOARD_HEADER_OWN_STEM))
  return [...new Set([...threads, ...names.filter((name) => !owned.includes(name)), ...owned])]
}

export const headersWithin = (
  headers: Record<string, string>,
  { fitting, most, bytes }: DashboardHeaderRules,
): Record<string, string> => {
  const kept = new Map<string, string>()
  let room = bytes ?? Infinity
  for (const name of weightiestFirst(headers)) {
    const value = fitting(name, headers[name] ?? '')
    if (!value || kept.size >= most) continue
    const size = headerBytesOf(name) + headerBytesOf(value) + DASHBOARD_HEADER_LINE_BYTES
    if (size > room) continue
    room -= size
    kept.set(name, value)
  }
  return Object.fromEntries(
    Object.keys(headers).flatMap((name) => {
      const value = kept.get(name)
      return value === undefined ? [] : [[name, value]]
    }),
  )
}
