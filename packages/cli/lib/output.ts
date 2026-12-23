import {
  CLI_C1_TO,
  CLI_CELL_MAX,
  CLI_DASHES,
  CLI_DEFAULT_COLUMNS,
  CLI_DELETED_FIELD,
  CLI_DELETE_CODE,
  CLI_ELLIPSIS,
  CLI_HEX_RADIX,
  CLI_HIDDEN_COLUMNS,
  CLI_ID_FIELD,
  CLI_INDENT,
  CLI_ISO_TIME,
  CLI_MIN_VALUE_WIDTH,
  CLI_NO_WORD,
  CLI_OBJECT_FIELD,
  CLI_PRINTABLE_FROM,
  CLI_RECORD_MAX_LINES,
  CLI_SCALAR_TYPES,
  CLI_TABLE_MAX_COLUMNS,
  CLI_TABLE_SAMPLE,
  CLI_TABLE_SPACER,
  CLI_UNICODE_ESCAPE,
  CLI_UNICODE_ESCAPE_DIGITS,
  CLI_UNICODE_ESCAPE_PAD,
  CLI_UNSEEN,
  CLI_WHOLE_WORD_MAX,
  CLI_WIDE,
  CLI_WIDE_COLUMNS,
  CLI_WORD_GAP,
  CLI_YES_WORD,
  CLI_ZERO_WIDTH,
} from '#cli/constants/cli'
import { CLI_NOTHING, cliItems, cliMore, cliRemoved } from '#cli/constants/cli-copy'
import { kebabOf } from '#cli/lib/names'
import { isList, isRecord } from '#cli/lib/values'
import type { CliIo, CliWideRange } from '#cli/types/interfaces/cli'

export const widthOf = (io: CliIo): number =>
  io.columns !== undefined && io.columns > 0 ? io.columns : CLI_DEFAULT_COLUMNS

const within = (ranges: readonly CliWideRange[], code: number): boolean =>
  ranges.some((range) => code >= range.from && code <= range.to)

const pointOf = (char: string): number => char.codePointAt(0) ?? 0

export const cleanText = (text: string): string => {
  let clean = ''
  for (const char of text) {
    const code = pointOf(char)
    if (within(CLI_UNSEEN, code)) continue
    const control =
      code < CLI_PRINTABLE_FROM || (code >= CLI_DELETE_CODE && code < CLI_C1_TO)
    clean += control ? ' ' : char
  }
  return clean
}

const hiddenInJson = (code: number): boolean =>
  within(CLI_UNSEEN, code) || (code >= CLI_DELETE_CODE && code < CLI_C1_TO)

const escapedUnits = (char: string): string => {
  let escaped = ''
  for (let index = 0; index < char.length; index += 1) {
    const digits = char
      .charCodeAt(index)
      .toString(CLI_HEX_RADIX)
      .padStart(CLI_UNICODE_ESCAPE_DIGITS, CLI_UNICODE_ESCAPE_PAD)
    escaped += `${CLI_UNICODE_ESCAPE}${digits}`
  }
  return escaped
}

export const jsonText = (value: unknown): string => {
  const text = JSON.stringify(value, null, CLI_INDENT) ?? String(value)
  let safe = ''
  let from = 0
  let index = 0
  for (const char of text) {
    if (hiddenInJson(pointOf(char))) {
      safe += `${text.slice(from, index)}${escapedUnits(char)}`
      from = index + char.length
    }
    index += char.length
  }
  return from === 0 ? text : `${safe}${text.slice(from)}`
}

export const printJson = (io: CliIo, value: unknown): void => io.out(jsonText(value))

const columnsOfChar = (char: string): number => {
  const code = pointOf(char)
  if (within(CLI_ZERO_WIDTH, code)) return 0
  return within(CLI_WIDE, code) ? CLI_WIDE_COLUMNS : 1
}

export const displayWidth = (text: string): number => {
  let width = 0
  for (const char of text) width += columnsOfChar(char)
  return width
}

const cut = (text: string, width: number): string => {
  let kept = ''
  let used = 0
  for (const char of text) {
    const size = columnsOfChar(char)
    if (used + size > width) break
    kept += char
    used += size
  }
  return kept
}

const clipped = (text: string, width: number): string =>
  displayWidth(text) <= width ? text : `${cut(text, width - 1)}${CLI_ELLIPSIS}`

const wrappedLines = (text: string, room: number): string[] => {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(CLI_WORD_GAP)) {
    const piece = displayWidth(word) > CLI_WHOLE_WORD_MAX ? clipped(word, room) : word
    const joined = line ? `${line}${CLI_WORD_GAP}${piece}` : piece
    if (line && displayWidth(joined) > room) {
      lines.push(line)
      line = piece
    } else {
      line = joined
    }
  }
  lines.push(line)
  if (lines.length <= CLI_RECORD_MAX_LINES) return lines
  const last = lines[CLI_RECORD_MAX_LINES - 1] ?? ''
  return [...lines.slice(0, CLI_RECORD_MAX_LINES - 1), `${cut(last, room - 1)}${CLI_ELLIPSIS}`]
}

const padded = (text: string, width: number): string =>
  `${text}${' '.repeat(Math.max(width - displayWidth(text), 0))}`

const isScalar = (value: unknown): boolean =>
  value === null || CLI_SCALAR_TYPES.includes(typeof value)

const isShown = (value: unknown): boolean =>
  isScalar(value) || (Array.isArray(value) && value.every(isScalar))

const isRows = (value: unknown): value is Record<string, unknown>[] =>
  Array.isArray(value) && value.length > 0 && value.every(isRecord)

export const cellOf = (value: unknown): string => {
  if (value === null || value === undefined) return ''
  if (typeof value === 'boolean') return value ? CLI_YES_WORD : CLI_NO_WORD
  if (typeof value === 'string') {
    const time = CLI_ISO_TIME.exec(value)
    return time ? `${time[1]} ${time[2]}` : cleanText(value)
  }
  if (Array.isArray(value)) {
    return value.every(isScalar) ? value.map(cellOf).join(', ') : cliItems(value.length)
  }
  return isRecord(value) ? cleanText(JSON.stringify(value)) : String(value)
}

const headerOf = (key: string): string => kebabOf(key).replace(CLI_DASHES, ' ').toUpperCase()

export const columnsOf = (rows: readonly Record<string, unknown>[]): string[] => {
  const keys: string[] = []
  for (const row of rows.slice(0, CLI_TABLE_SAMPLE)) {
    for (const [key, value] of Object.entries(row)) {
      if (isShown(value) && !keys.includes(key) && !CLI_HIDDEN_COLUMNS.includes(key)) keys.push(key)
    }
  }
  const ordered = keys.includes(CLI_ID_FIELD)
    ? [CLI_ID_FIELD, ...keys.filter((key) => key !== CLI_ID_FIELD)]
    : keys
  return ordered.slice(0, CLI_TABLE_MAX_COLUMNS)
}

export const tableOf = (
  rows: readonly Record<string, unknown>[],
  columns: readonly string[],
  width: number,
): string[] => {
  const headers = columns.map(headerOf)
  const cells = rows.map((row) => columns.map((column) => cellOf(row[column])))
  const widths = columns.map((_column, index) =>
    Math.min(
      CLI_CELL_MAX,
      Math.max(
        displayWidth(headers[index] ?? ''),
        ...cells.map((line) => displayWidth(line[index] ?? '')),
      ),
    ),
  )
  const used = (count: number): number =>
    count === 0
      ? 0
      : widths.slice(0, count).reduce((sum, value) => sum + value, 0) +
        CLI_TABLE_SPACER.length * (count - 1)
  let shown = columns.length
  while (shown > 1 && used(shown) > width) shown -= 1
  const room = shown === 1 ? width : width - used(shown - 1) - CLI_TABLE_SPACER.length
  const lastWidth = Math.max(Math.min(widths[shown - 1] ?? 0, room), 1)
  const line = (values: readonly string[]): string =>
    values
      .slice(0, shown)
      .map((value, index) =>
        index === shown - 1
          ? clipped(value, lastWidth)
          : padded(clipped(value, widths[index] ?? 0), widths[index] ?? 0),
      )
      .join(CLI_TABLE_SPACER)
      .trimEnd()
  return [line(headers), ...cells.map(line)]
}

export const recordLines = (record: Record<string, unknown>, width: number): string[] => {
  const keys = Object.keys(record).filter((key) => key !== CLI_OBJECT_FIELD)
  const flat = keys.filter((key) => !isRows(record[key]))
  const nested = keys.filter((key) => isRows(record[key]))
  const pad = Math.max(0, ...flat.map((key) => key.length))
  const room = Math.max(width - pad - CLI_TABLE_SPACER.length, CLI_MIN_VALUE_WIDTH)
  return [
    ...flat.flatMap((key) =>
      wrappedLines(cellOf(record[key]), room).map((part, index) =>
        `${(index === 0 ? key : '').padEnd(pad)}${CLI_TABLE_SPACER}${part}`.trimEnd(),
      ),
    ),
    ...nested.flatMap((key) => {
      const rows = record[key]
      if (!isRows(rows)) return []
      const inner = Math.max(width - CLI_TABLE_SPACER.length, CLI_MIN_VALUE_WIDTH)
      return [
        '',
        `${key}:`,
        ...tableOf(rows, columnsOf(rows), inner).map((row) => `${CLI_TABLE_SPACER}${row}`),
      ]
    }),
  ]
}

export const printRows = (io: CliIo, rows: readonly unknown[]): void => {
  if (rows.length === 0) {
    io.err(CLI_NOTHING)
    return
  }
  const records = rows.filter(isRecord)
  if (records.length < rows.length) {
    io.out(rows.map(cellOf).join('\n'))
    return
  }
  io.out(tableOf(records, columnsOf(records), widthOf(io)).join('\n'))
}

export const printAnswer = (io: CliIo, answer: unknown, json: boolean): void => {
  if (json) {
    printJson(io, answer)
    return
  }
  if (isList(answer)) {
    printRows(io, answer.data)
    if (answer.hasMore === true) {
      io.err(cliMore(answer.data.length, typeof answer.total === 'number' ? answer.total : null))
    }
    return
  }
  if (Array.isArray(answer)) {
    printRows(io, answer)
    return
  }
  if (isRecord(answer)) {
    io.out(
      answer[CLI_DELETED_FIELD] === true
        ? cliRemoved(cellOf(answer[CLI_ID_FIELD]))
        : recordLines(answer, widthOf(io)).join('\n'),
    )
    return
  }
  io.out(cellOf(answer))
}
