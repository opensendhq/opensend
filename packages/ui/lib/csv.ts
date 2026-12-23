import {
  CSV_BYTE_ORDER_MARK,
  CSV_CARRIAGE_RETURN,
  CSV_FORMULA_GUARD,
  CSV_FORMULA_INSIDE,
  CSV_FORMULA_START,
  CSV_LINE_FEED,
  CSV_LIST_SEPARATOR,
  CSV_MIME_TYPE,
  CSV_NEEDS_QUOTES,
  CSV_QUOTE,
  CSV_QUOTE_MARK,
  CSV_ROW_BREAK,
  CSV_SEPARATOR,
  CSV_SEPARATORS,
} from '#ui/constants/lib'
import { saveFile } from '#ui/lib/save-file'

const plainText = (value: string): string => {
  const inside = value.replace(CSV_FORMULA_INSIDE, CSV_FORMULA_GUARD)
  return CSV_FORMULA_START.test(value) ? `'${inside}` : inside
}

const csvText = (value: unknown): string => {
  if (value === null || value === undefined) return ''
  if (typeof value === 'string') return plainText(value)
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (Array.isArray(value) && value.every((entry) => typeof entry !== 'object' || entry === null)) {
    return value.map(csvText).join(CSV_LIST_SEPARATOR)
  }
  return JSON.stringify(value)
}

export const csvCell = (value: unknown): string => {
  const text = csvText(value)
  return CSV_NEEDS_QUOTES.test(text) ? `"${text.replace(CSV_QUOTE, '""')}"` : text
}

export const csvOf = (columns: string[], rows: Record<string, unknown>[]): string =>
  [
    columns.map(csvCell).join(CSV_SEPARATOR),
    ...rows.map((row) => columns.map((column) => csvCell(row[column])).join(CSV_SEPARATOR)),
  ].join(CSV_ROW_BREAK)

export const saveCsv = (filename: string, columns: string[], rows: Record<string, unknown>[]) =>
  saveFile(
    new Blob([CSV_BYTE_ORDER_MARK, csvOf(columns, rows)], { type: CSV_MIME_TYPE }),
    filename,
  )

const separatorOf = (text: string): string => {
  const end = text.indexOf(CSV_LINE_FEED)
  const first = end === -1 ? text : text.slice(0, end)
  let best = CSV_SEPARATOR
  let most = 0
  for (const separator of CSV_SEPARATORS) {
    const count = first.split(separator).length - 1
    if (count > most) {
      best = separator
      most = count
    }
  }
  return best
}

export const parseCsv = (text: string): string[][] => {
  const source = text.startsWith(CSV_BYTE_ORDER_MARK) ? text.slice(1) : text
  const separator = separatorOf(source)
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  const endRow = () => {
    row.push(cell)
    cell = ''
    if (row.some((value) => value.trim() !== '')) rows.push(row)
    row = []
  }
  for (let index = 0; index < source.length; index++) {
    const char = source[index] ?? ''
    if (quoted) {
      if (char !== CSV_QUOTE_MARK) {
        cell += char
      } else if (source[index + 1] === CSV_QUOTE_MARK) {
        cell += CSV_QUOTE_MARK
        index++
      } else {
        quoted = false
      }
    } else if (char === CSV_QUOTE_MARK && cell === '') {
      quoted = true
    } else if (char === separator) {
      row.push(cell)
      cell = ''
    } else if (char === CSV_LINE_FEED || char === CSV_CARRIAGE_RETURN) {
      if (char === CSV_CARRIAGE_RETURN && source[index + 1] === CSV_LINE_FEED) index++
      endRow()
    } else {
      cell += char
    }
  }
  endRow()
  return rows
}
