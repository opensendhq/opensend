import { DASHBOARD_ASK_REDACTED, DASHBOARD_ASK_SECRET_FIELDS } from '#api/constants/dashboard-ask'
import {
  DASHBOARD_ASK_CARRIAGE_RETURN,
  DASHBOARD_ASK_CSV_DELIMITERS,
  DASHBOARD_ASK_CSV_QUOTE,
  DASHBOARD_ASK_CSV_QUOTES,
  DASHBOARD_ASK_FILE_TYPES,
  DASHBOARD_ASK_JSON_INDENT,
  DASHBOARD_ASK_LINE_BREAK,
  DASHBOARD_ASK_NAME_GAP,
  DASHBOARD_ASK_NAME_HUMP,
  DASHBOARD_ASK_NAME_SPLIT,
  DASHBOARD_ASK_SECRET_LINE,
  DASHBOARD_ASK_SECRET_SHAPE,
} from '#api/constants/dashboard-ask-files'
import type { DashboardAskShownText } from '#api/types/interfaces/dashboard-ask'
import type { DashboardAskFileType } from '#api/types/types/dashboard-ask'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export const withoutSecrets = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(withoutSecrets)
  if (!isRecord(value)) return value
  return Object.fromEntries(
    Object.entries(value).map(([key, inner]) => [
      key,
      DASHBOARD_ASK_SECRET_FIELDS.includes(key) ? DASHBOARD_ASK_REDACTED : withoutSecrets(inner),
    ]),
  )
}

const secretNamed = (name: string): boolean => {
  const words = name
    .replace(DASHBOARD_ASK_NAME_HUMP, DASHBOARD_ASK_NAME_GAP)
    .toLowerCase()
    .split(DASHBOARD_ASK_NAME_SPLIT)
    .filter(Boolean)
  const names = new Set([words.join(''), words.at(-1) ?? '', words.slice(-2).join('')])
  return DASHBOARD_ASK_SECRET_FIELDS.some((field) => names.has(field.toLowerCase()))
}

const namedWithoutSecrets = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(namedWithoutSecrets)
  if (!isRecord(value)) return value
  return Object.fromEntries(
    Object.entries(value).map(([key, inner]) => [
      key,
      secretNamed(key) ? DASHBOARD_ASK_REDACTED : namedWithoutSecrets(inner),
    ]),
  )
}

const parsedJson = (text: string): unknown => {
  try {
    return JSON.parse(text) as unknown
  } catch {
    return undefined
  }
}

const jsonShown = (text: string): DashboardAskShownText | null => {
  const parsed = parsedJson(text)
  if (parsed === undefined) return null
  const safe = namedWithoutSecrets(parsed)
  const hidden = JSON.stringify(safe) !== JSON.stringify(parsed)
  return { text: hidden ? JSON.stringify(safe, null, DASHBOARD_ASK_JSON_INDENT) : text, hidden }
}

const delimiterOf = (text: string): string => {
  const [header = ''] = text.split(DASHBOARD_ASK_LINE_BREAK)
  const counted = DASHBOARD_ASK_CSV_DELIMITERS.map((delimiter) => ({
    delimiter,
    count: header.split(delimiter).length,
  }))
  return counted.reduce((best, next) => (next.count > best.count ? next : best)).delimiter
}

const csvRowsOf = (text: string, delimiter: string): string[][] => {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  for (let index = 0; index < text.length; index += 1) {
    const char = text.charAt(index)
    if (quoted) {
      if (char !== DASHBOARD_ASK_CSV_QUOTE) cell += char
      else if (text.charAt(index + 1) === DASHBOARD_ASK_CSV_QUOTE) {
        cell += char
        index += 1
      } else quoted = false
    } else if (char === DASHBOARD_ASK_CSV_QUOTE) quoted = true
    else if (char === delimiter) {
      row.push(cell)
      cell = ''
    } else if (char === DASHBOARD_ASK_LINE_BREAK) {
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else if (char !== DASHBOARD_ASK_CARRIAGE_RETURN) cell += char
  }
  if (cell !== '' || row.length > 0) {
    row.push(cell)
    rows.push(row)
  }
  return rows
}

const csvCellOf = (cell: string, delimiter: string): string => {
  const marks = [
    DASHBOARD_ASK_CSV_QUOTE,
    delimiter,
    DASHBOARD_ASK_LINE_BREAK,
    DASHBOARD_ASK_CARRIAGE_RETURN,
  ]
  if (!marks.some((mark) => cell.includes(mark))) return cell
  const doubled = cell.replaceAll(DASHBOARD_ASK_CSV_QUOTE, DASHBOARD_ASK_CSV_QUOTES)
  return `${DASHBOARD_ASK_CSV_QUOTE}${doubled}${DASHBOARD_ASK_CSV_QUOTE}`
}

const csvShown = (text: string): DashboardAskShownText | null => {
  const delimiter = delimiterOf(text)
  const rows = csvRowsOf(text, delimiter)
  const [header = [], ...body] = rows
  const columns = new Set(header.flatMap((name, column) => (secretNamed(name) ? [column] : [])))
  const hides = body.some((row) => row.some((cell, column) => cell !== '' && columns.has(column)))
  if (!hides) return null
  const hiddenIn = (row: string[]): string[] =>
    row.map((cell, column) =>
      columns.has(column) && cell !== '' ? DASHBOARD_ASK_REDACTED : cell,
    )
  return {
    text: [header, ...body.map(hiddenIn)]
      .map((row) => row.map((cell) => csvCellOf(cell, delimiter)).join(delimiter))
      .join(DASHBOARD_ASK_LINE_BREAK),
    hidden: true,
  }
}

const linesShown = (shown: DashboardAskShownText): DashboardAskShownText => {
  const text = shown.text.replace(
    DASHBOARD_ASK_SECRET_LINE,
    (whole: string, lead: string, name: string, joint: string) =>
      secretNamed(name) ? `${lead}${name}${joint}${DASHBOARD_ASK_REDACTED}` : whole,
  )
  return { text, hidden: shown.hidden || text !== shown.text }
}

const shapesShown = (shown: DashboardAskShownText): DashboardAskShownText => {
  const text = shown.text.replace(DASHBOARD_ASK_SECRET_SHAPE, DASHBOARD_ASK_REDACTED)
  return { text, hidden: shown.hidden || text !== shown.text }
}

export const textWithoutSecrets = (
  text: string,
  type: DashboardAskFileType,
): DashboardAskShownText => {
  const json = type === DASHBOARD_ASK_FILE_TYPES.JSON ? jsonShown(text) : null
  if (json) return shapesShown(json)
  const csv = type === DASHBOARD_ASK_FILE_TYPES.CSV ? csvShown(text) : null
  return shapesShown(linesShown(csv ?? { text, hidden: false }))
}
