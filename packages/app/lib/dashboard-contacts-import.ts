import {
  DASHBOARD_CONTACTS_IMPORT_EMAIL_HEADERS,
  DASHBOARD_CONTACTS_IMPORT_FALSE,
  DASHBOARD_CONTACTS_IMPORT_FIRST_COLUMN,
  DASHBOARD_CONTACTS_IMPORT_FIRST_HEADERS,
  DASHBOARD_CONTACTS_IMPORT_FULL_HEADERS,
  DASHBOARD_CONTACTS_IMPORT_HEADER_NOISE,
  DASHBOARD_CONTACTS_IMPORT_LAST_HEADERS,
  DASHBOARD_CONTACTS_IMPORT_NAME_GAP,
  DASHBOARD_CONTACTS_IMPORT_NO_ADDRESS,
  DASHBOARD_CONTACTS_IMPORT_TRUE,
  DASHBOARD_CONTACTS_IMPORT_TWICE,
} from '@/constants/dashboard-contacts-import'
import type {
  DashboardContactDraft,
  DashboardContactsImportColumn,
  DashboardContactsImportKnownProperty,
  DashboardContactsImportPlan,
  DashboardContactsImportProperty,
  DashboardContactsImportRefusal,
} from '@/types/interfaces/dashboard-contacts-import'
import { DASHBOARD_PROPERTY_TYPES } from '@repo/api/constants/dashboard-people'
import { EMAIL } from '@repo/ui/constants/lib'

const plain = (header: string): string =>
  header.trim().toLowerCase().replace(DASHBOARD_CONTACTS_IMPORT_HEADER_NOISE, '')

const columnNamed = (
  header: string[],
  names: string[],
  taken: number[],
): DashboardContactsImportColumn | null => {
  const index = header.findIndex(
    (title, position) => !taken.includes(position) && names.includes(plain(title)),
  )
  return index === -1 ? null : { index, header: header[index]?.trim() ?? '' }
}

const typed = (value: string, type: string): string | number | boolean | undefined => {
  const text = value.trim()
  if (!text) return undefined
  if (type === DASHBOARD_PROPERTY_TYPES.NUMBER) {
    const number = Number(text)
    return Number.isFinite(number) ? number : undefined
  }
  if (type === DASHBOARD_PROPERTY_TYPES.BOOLEAN) {
    if (DASHBOARD_CONTACTS_IMPORT_TRUE.includes(text.toLowerCase())) return true
    if (DASHBOARD_CONTACTS_IMPORT_FALSE.includes(text.toLowerCase())) return false
    return undefined
  }
  return text
}

const namesOf = (
  row: string[],
  first: DashboardContactsImportColumn | null,
  last: DashboardContactsImportColumn | null,
  full: DashboardContactsImportColumn | null,
): Pick<DashboardContactDraft, 'firstName' | 'lastName'> => {
  const whole = full ? (row[full.index] ?? '').trim() : ''
  const [lead = '', ...rest] = whole ? whole.split(DASHBOARD_CONTACTS_IMPORT_NAME_GAP) : []
  return {
    firstName: first ? (row[first.index] ?? '').trim() : lead,
    lastName: last ? (row[last.index] ?? '').trim() : rest.join(' '),
  }
}

export const contactsImportPlan = (
  table: string[][],
  known: readonly DashboardContactsImportKnownProperty[],
): DashboardContactsImportPlan => {
  const top = table[0] ?? []
  const headed = top.length > 0 && !top.some((cell) => EMAIL.test(cell.trim()))
  const header = headed ? top : []
  const body = headed ? table.slice(1) : table
  const guessed = top.findIndex((cell) => EMAIL.test(cell.trim()))
  const email = headed
    ? columnNamed(header, DASHBOARD_CONTACTS_IMPORT_EMAIL_HEADERS, [])
    : guessed === -1
      ? null
      : { index: guessed, header: DASHBOARD_CONTACTS_IMPORT_FIRST_COLUMN() }
  const used = email ? [email.index] : []
  const first = columnNamed(header, DASHBOARD_CONTACTS_IMPORT_FIRST_HEADERS, used)
  const last = columnNamed(header, DASHBOARD_CONTACTS_IMPORT_LAST_HEADERS, used)
  const full =
    first || last ? null : columnNamed(header, DASHBOARD_CONTACTS_IMPORT_FULL_HEADERS, used)
  const names = [first, last, full].flatMap((column) => (column ? [column] : []))
  const claimed = [...used, ...names.map((column) => column.index)]
  const properties: DashboardContactsImportProperty[] = header.flatMap((title, index) => {
    const match = claimed.includes(index)
      ? undefined
      : known.find((property) => plain(property.key) === plain(title))
    return match ? [{ index, header: title.trim(), key: match.key, type: match.type }] : []
  })
  const kept = new Set([...claimed, ...properties.map((property) => property.index)])
  const ignored = header.flatMap((title, index) =>
    kept.has(index) || !title.trim() ? [] : [title.trim()],
  )
  const drafts: DashboardContactDraft[] = []
  const skipped: DashboardContactsImportRefusal[] = []
  const seen = new Set<string>()
  body.forEach((row, position) => {
    const line = position + (headed ? 2 : 1)
    const address = email ? (row[email.index] ?? '').trim().toLowerCase() : ''
    if (!EMAIL.test(address)) {
      skipped.push({ row: line, email: address, reason: DASHBOARD_CONTACTS_IMPORT_NO_ADDRESS() })
      return
    }
    if (seen.has(address)) {
      skipped.push({ row: line, email: address, reason: DASHBOARD_CONTACTS_IMPORT_TWICE() })
      return
    }
    seen.add(address)
    drafts.push({
      row: line,
      email: address,
      ...namesOf(row, first, last, full),
      properties: Object.fromEntries(
        properties.flatMap((property) => {
          const value = typed(row[property.index] ?? '', property.type)
          return value === undefined ? [] : [[property.key, value]]
        }),
      ),
    })
  })
  return { email, names, properties, ignored, drafts, skipped }
}
