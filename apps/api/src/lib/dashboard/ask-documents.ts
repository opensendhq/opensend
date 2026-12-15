import {
  DASHBOARD_ASK_DOCUMENT_CHARS_MAX,
  DASHBOARD_ASK_FILE_TYPES,
  DASHBOARD_ASK_LINE_BREAK,
  DASHBOARD_CSV_NEEDS_QUOTES,
  DASHBOARD_CSV_QUOTES,
  DASHBOARD_XLSX_BOOLEANS,
  DASHBOARD_XLSX_CELL,
  DASHBOARD_XLSX_CELL_TYPES,
  DASHBOARD_XLSX_COLUMN,
  DASHBOARD_XLSX_ID,
  DASHBOARD_XLSX_LETTER_START,
  DASHBOARD_XLSX_LETTERS,
  DASHBOARD_XLSX_NAME,
  DASHBOARD_XLSX_PATHS,
  DASHBOARD_XLSX_PHONETIC,
  DASHBOARD_XLSX_RELATION_ID,
  DASHBOARD_XLSX_RELATION_TAG,
  DASHBOARD_XLSX_ROW,
  DASHBOARD_XLSX_SHARED,
  DASHBOARD_XLSX_SHEET_TAG,
  DASHBOARD_XLSX_TARGET,
  DASHBOARD_XLSX_TEXT,
  DASHBOARD_XLSX_TRUE,
  DASHBOARD_XLSX_TYPE,
  DASHBOARD_XLSX_VALUE,
  DASHBOARD_XML_DECIMAL_MARK,
  DASHBOARD_XML_ENTITIES,
  DASHBOARD_XML_ENTITY,
  DASHBOARD_XML_HEX,
  DASHBOARD_XML_HEX_MARK,
  DASHBOARD_ZIP_COMMENT_MAX,
  DASHBOARD_ZIP_DEFLATED,
  DASHBOARD_ZIP_END,
  DASHBOARD_ZIP_END_SIZE,
  DASHBOARD_ZIP_ENTRIES_MAX,
  DASHBOARD_ZIP_ENTRY,
  DASHBOARD_ZIP_ENTRY_SIZE,
  DASHBOARD_ZIP_FORMAT,
  DASHBOARD_ZIP_INFLATED_MAX,
  DASHBOARD_ZIP_LOCAL,
  DASHBOARD_ZIP_LOCAL_SIZE,
  DASHBOARD_ZIP_STORED,
  dashboardAskPdfPage,
  dashboardAskSheetHead,
} from '#api/constants/dashboard-ask-files'
import type { DashboardZipEntry } from '#api/types/interfaces/dashboard-ask'
import type { DashboardAskFileType } from '#api/types/types/dashboard-ask'

const utf8 = new TextDecoder()

const endOf = (view: DataView): number => {
  const last = view.byteLength - DASHBOARD_ZIP_END_SIZE
  const first = Math.max(0, last - DASHBOARD_ZIP_COMMENT_MAX)
  for (let at = last; at >= first; at -= 1) {
    if (view.getUint32(at, true) === DASHBOARD_ZIP_END) return at
  }
  return -1
}

const entriesOf = (bytes: Uint8Array): Map<string, DashboardZipEntry> => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const entries = new Map<string, DashboardZipEntry>()
  const end = endOf(view)
  if (end < 0) return entries
  const count = Math.min(view.getUint16(end + 10, true), DASHBOARD_ZIP_ENTRIES_MAX)
  let at = view.getUint32(end + 16, true)
  for (let index = 0; index < count; index += 1) {
    if (at + DASHBOARD_ZIP_ENTRY_SIZE > view.byteLength) break
    if (view.getUint32(at, true) !== DASHBOARD_ZIP_ENTRY) break
    const nameLength = view.getUint16(at + 28, true)
    const extraLength = view.getUint16(at + 30, true)
    const commentLength = view.getUint16(at + 32, true)
    const name = utf8.decode(bytes.subarray(at + DASHBOARD_ZIP_ENTRY_SIZE, at + DASHBOARD_ZIP_ENTRY_SIZE + nameLength))
    entries.set(name, {
      name,
      method: view.getUint16(at + 10, true),
      size: view.getUint32(at + 20, true),
      offset: view.getUint32(at + 42, true),
    })
    at += DASHBOARD_ZIP_ENTRY_SIZE + nameLength + extraLength + commentLength
  }
  return entries
}

const inflated = async (data: Uint8Array): Promise<Uint8Array | null> => {
  const stream = new Blob([new Uint8Array(data)])
    .stream()
    .pipeThrough(new DecompressionStream(DASHBOARD_ZIP_FORMAT))
  const reader = stream.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    if (total > DASHBOARD_ZIP_INFLATED_MAX) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
  const joined = new Uint8Array(total)
  let at = 0
  for (const chunk of chunks) {
    joined.set(chunk, at)
    at += chunk.byteLength
  }
  return joined
}

const fileIn = async (
  bytes: Uint8Array,
  entries: Map<string, DashboardZipEntry>,
  name: string,
): Promise<string | null> => {
  const entry = entries.get(name)
  if (!entry) return null
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (entry.offset + DASHBOARD_ZIP_LOCAL_SIZE > view.byteLength) return null
  if (view.getUint32(entry.offset, true) !== DASHBOARD_ZIP_LOCAL) return null
  const start =
    entry.offset +
    DASHBOARD_ZIP_LOCAL_SIZE +
    view.getUint16(entry.offset + 26, true) +
    view.getUint16(entry.offset + 28, true)
  const data = bytes.subarray(start, start + entry.size)
  if (entry.method === DASHBOARD_ZIP_STORED) return utf8.decode(data)
  if (entry.method !== DASHBOARD_ZIP_DEFLATED) return null
  const plain = await inflated(data)
  return plain ? utf8.decode(plain) : null
}

const xmlText = (xml: string): string =>
  xml.replace(DASHBOARD_XML_ENTITY, (whole: string, name: string) => {
    if (name.startsWith(DASHBOARD_XML_HEX_MARK)) {
      return String.fromCodePoint(Number.parseInt(name.slice(DASHBOARD_XML_HEX_MARK.length), DASHBOARD_XML_HEX))
    }
    if (name.startsWith(DASHBOARD_XML_DECIMAL_MARK)) {
      return String.fromCodePoint(Number(name.slice(DASHBOARD_XML_DECIMAL_MARK.length)))
    }
    return DASHBOARD_XML_ENTITIES[name] ?? whole
  })

const runsOf = (xml: string): string =>
  [...xml.replace(DASHBOARD_XLSX_PHONETIC, '').matchAll(DASHBOARD_XLSX_TEXT)]
    .map((match) => xmlText(match[1] ?? ''))
    .join('')

const columnOf = (attributes: string): number => {
  const letters = DASHBOARD_XLSX_COLUMN.exec(attributes)?.[1] ?? ''
  return [...letters].reduce(
    (sum, letter) => sum * DASHBOARD_XLSX_LETTERS + letter.charCodeAt(0) - DASHBOARD_XLSX_LETTER_START,
    0,
  )
}

const csvCell = (value: string): string =>
  DASHBOARD_CSV_NEEDS_QUOTES.test(value) ? `"${value.replace(DASHBOARD_CSV_QUOTES, '""')}"` : value

const cellOf = (attributes: string, inner: string, shared: string[]): string => {
  const type = DASHBOARD_XLSX_TYPE.exec(attributes)?.[1] ?? ''
  if (type === DASHBOARD_XLSX_CELL_TYPES.INLINE) return runsOf(inner)
  const value = xmlText(DASHBOARD_XLSX_VALUE.exec(inner)?.[1] ?? '')
  if (type === DASHBOARD_XLSX_CELL_TYPES.SHARED) return shared[Number(value)] ?? ''
  if (type === DASHBOARD_XLSX_CELL_TYPES.BOOLEAN) {
    return DASHBOARD_XLSX_BOOLEANS[value === DASHBOARD_XLSX_TRUE ? 1 : 0] ?? value
  }
  return value
}

const sheetText = (xml: string, shared: string[]): string =>
  [...xml.matchAll(DASHBOARD_XLSX_ROW)]
    .map((row) => {
      const cells: string[] = []
      for (const cell of (row[1] ?? '').matchAll(DASHBOARD_XLSX_CELL)) {
        const attributes = cell[1] ?? ''
        const column = columnOf(attributes)
        const value = cellOf(attributes, cell[2] ?? '', shared)
        const place = column > 0 ? column - 1 : cells.length
        while (cells.length < place) cells.push('')
        cells[place] = csvCell(value)
      }
      return cells.join(',')
    })
    .join(DASHBOARD_ASK_LINE_BREAK)

const targetOf = (target: string): string =>
  target.startsWith('/') ? target.slice(1) : `${DASHBOARD_XLSX_PATHS.FOLDER}${target}`

const spreadsheetText = async (bytes: Uint8Array): Promise<string | null> => {
  const entries = entriesOf(bytes)
  const workbook = await fileIn(bytes, entries, DASHBOARD_XLSX_PATHS.WORKBOOK)
  const relations = await fileIn(bytes, entries, DASHBOARD_XLSX_PATHS.RELATIONS)
  if (workbook === null || relations === null) return null
  const strings = (await fileIn(bytes, entries, DASHBOARD_XLSX_PATHS.STRINGS)) ?? ''
  const shared = [...strings.matchAll(DASHBOARD_XLSX_SHARED)].map((match) => runsOf(match[1] ?? ''))
  const targets = new Map(
    [...relations.matchAll(DASHBOARD_XLSX_RELATION_TAG)].flatMap((match) => {
      const id = DASHBOARD_XLSX_ID.exec(match[0])?.[1]
      const target = DASHBOARD_XLSX_TARGET.exec(match[0])?.[1]
      return id && target ? [[id, targetOf(target)]] : []
    }),
  )
  const parts: string[] = []
  let length = 0
  for (const match of workbook.matchAll(DASHBOARD_XLSX_SHEET_TAG)) {
    if (length > DASHBOARD_ASK_DOCUMENT_CHARS_MAX) break
    const name = xmlText(DASHBOARD_XLSX_NAME.exec(match[0])?.[1] ?? '')
    const target = targets.get(DASHBOARD_XLSX_RELATION_ID.exec(match[0])?.[1] ?? '')
    const xml = target ? await fileIn(bytes, entries, target) : null
    if (xml === null) continue
    const text = `${dashboardAskSheetHead(name)}${DASHBOARD_ASK_LINE_BREAK}${sheetText(xml, shared)}`
    parts.push(text)
    length += text.length
  }
  return parts.join(`${DASHBOARD_ASK_LINE_BREAK}${DASHBOARD_ASK_LINE_BREAK}`)
}

const pdfText = async (bytes: Uint8Array): Promise<string | null> => {
  try {
    const { extractText, getDocumentProxy } = await import('unpdf')
    const document = await getDocumentProxy(new Uint8Array(bytes))
    const { text } = await extractText(document, { mergePages: false })
    const pages = Array.isArray(text) ? text : [text]
    return pages
      .map((page, index) => `${dashboardAskPdfPage(index + 1)}${DASHBOARD_ASK_LINE_BREAK}${page.trim()}`)
      .join(`${DASHBOARD_ASK_LINE_BREAK}${DASHBOARD_ASK_LINE_BREAK}`)
      .slice(0, DASHBOARD_ASK_DOCUMENT_CHARS_MAX)
  } catch {
    return null
  }
}

export const documentText = async (
  type: DashboardAskFileType,
  bytes: Uint8Array,
): Promise<string | null> => {
  if (type === DASHBOARD_ASK_FILE_TYPES.PDF) return pdfText(bytes)
  if (type === DASHBOARD_ASK_FILE_TYPES.XLSX) {
    try {
      return await spreadsheetText(bytes)
    } catch {
      return null
    }
  }
  return null
}
