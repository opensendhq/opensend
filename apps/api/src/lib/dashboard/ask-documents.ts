import {
  DASHBOARD_ASK_DOCUMENT_CHARS_MAX,
  DASHBOARD_ASK_FILE_TYPES,
  DASHBOARD_ASK_LINE_BREAK,
  DASHBOARD_ASK_PDF_PAGES_MAX,
  DASHBOARD_ASK_PDF_READ_MS,
  DASHBOARD_CSV_NEEDS_QUOTES,
  DASHBOARD_CSV_QUOTES,
  DASHBOARD_XLSX_BOOLEANS,
  DASHBOARD_XLSX_CELL,
  DASHBOARD_XLSX_CELL_CHARS_MAX,
  DASHBOARD_XLSX_CELL_TYPES,
  DASHBOARD_XLSX_COLUMN,
  DASHBOARD_XLSX_ID,
  DASHBOARD_XLSX_INDEX_MAX,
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
  DASHBOARD_XLSX_SHEETS_MAX,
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
  DASHBOARD_ZIP_INFLATED_ALL_MAX,
  DASHBOARD_ZIP_INFLATED_MAX,
  DASHBOARD_ZIP_LOCAL,
  DASHBOARD_ZIP_LOCAL_SIZE,
  DASHBOARD_ZIP_STORED,
  dashboardAskPdfPage,
  dashboardAskSheetHead,
} from '#api/constants/dashboard-ask-files'
import type { DashboardZipArchive, DashboardZipEntry } from '#api/types/interfaces/dashboard-ask'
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

const archiveOf = (bytes: Uint8Array): DashboardZipArchive => ({
  bytes,
  entries: entriesOf(bytes),
  left: DASHBOARD_ZIP_INFLATED_ALL_MAX,
})

const packedIn = (bytes: Uint8Array, entry: DashboardZipEntry): Uint8Array | null => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (entry.offset + DASHBOARD_ZIP_LOCAL_SIZE > view.byteLength) return null
  if (view.getUint32(entry.offset, true) !== DASHBOARD_ZIP_LOCAL) return null
  const start =
    entry.offset +
    DASHBOARD_ZIP_LOCAL_SIZE +
    view.getUint16(entry.offset + 26, true) +
    view.getUint16(entry.offset + 28, true)
  return bytes.subarray(start, start + entry.size)
}

const inflatedText = async (
  archive: DashboardZipArchive,
  data: Uint8Array,
  limit: number,
): Promise<string> => {
  const reader = new Blob([new Uint8Array(data)])
    .stream()
    .pipeThrough(new DecompressionStream(DASHBOARD_ZIP_FORMAT))
    .getReader()
  const decoder = new TextDecoder()
  const pieces: string[] = []
  let room = limit
  while (room > 0) {
    const { done, value } = await reader.read()
    if (done) return [...pieces, decoder.decode()].join('')
    const kept = value.subarray(0, room)
    room -= kept.byteLength
    archive.left -= kept.byteLength
    pieces.push(decoder.decode(kept, { stream: true }))
  }
  await reader.cancel()
  return pieces.join('')
}

const textIn = async (
  archive: DashboardZipArchive,
  name: string,
  limit: number,
): Promise<string | null> => {
  const entry = archive.entries.get(name)
  const data = entry ? packedIn(archive.bytes, entry) : null
  if (!entry || !data) return null
  const room = Math.min(limit, archive.left)
  if (entry.method === DASHBOARD_ZIP_DEFLATED) return inflatedText(archive, data, room)
  if (entry.method !== DASHBOARD_ZIP_STORED) return null
  const kept = data.subarray(0, room)
  archive.left -= kept.byteLength
  return utf8.decode(kept)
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

const runsOf = (xml: string): string => {
  let text = ''
  for (const match of xml.replace(DASHBOARD_XLSX_PHONETIC, '').matchAll(DASHBOARD_XLSX_TEXT)) {
    if (text.length >= DASHBOARD_XLSX_CELL_CHARS_MAX) break
    text += xmlText(match[1] ?? '')
  }
  return text
}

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

const rowText = (xml: string, shared: string[], room: number): string => {
  const cells: string[] = []
  let length = 0
  for (const cell of xml.matchAll(DASHBOARD_XLSX_CELL)) {
    if (length > room) break
    const attributes = cell[1] ?? ''
    const column = columnOf(attributes)
    const value = csvCell(
      cellOf(attributes, cell[2] ?? '', shared).slice(0, DASHBOARD_XLSX_CELL_CHARS_MAX),
    )
    const place = column > 0 ? column - 1 : cells.length
    while (cells.length < place) cells.push('')
    cells[place] = value
    length += value.length + 1
  }
  return cells.join(',')
}

const sheetText = (xml: string, shared: string[], room: number): string => {
  const rows: string[] = []
  let left = room
  for (const row of xml.matchAll(DASHBOARD_XLSX_ROW)) {
    if (left <= 0) break
    if (row[1] === undefined) continue
    const line = rowText(row[1], shared, left)
    rows.push(line)
    left -= line.length + 1
  }
  return rows.join(DASHBOARD_ASK_LINE_BREAK)
}

const sharedStringsOf = (xml: string): string[] => {
  const shared: string[] = []
  for (const match of xml.matchAll(DASHBOARD_XLSX_SHARED)) shared.push(runsOf(match[1] ?? ''))
  return shared
}

const targetOf = (target: string): string =>
  target.startsWith('/') ? target.slice(1) : `${DASHBOARD_XLSX_PATHS.FOLDER}${target}`

const targetsOf = (relations: string): Map<string, string> => {
  const targets = new Map<string, string>()
  for (const match of relations.matchAll(DASHBOARD_XLSX_RELATION_TAG)) {
    const id = DASHBOARD_XLSX_ID.exec(match[0])?.[1]
    const target = DASHBOARD_XLSX_TARGET.exec(match[0])?.[1]
    if (id && target) targets.set(id, targetOf(target))
  }
  return targets
}

const spreadsheetText = async (bytes: Uint8Array): Promise<string | null> => {
  const archive = archiveOf(bytes)
  const workbook = await textIn(archive, DASHBOARD_XLSX_PATHS.WORKBOOK, DASHBOARD_XLSX_INDEX_MAX)
  const relations = await textIn(archive, DASHBOARD_XLSX_PATHS.RELATIONS, DASHBOARD_XLSX_INDEX_MAX)
  if (workbook === null || relations === null) return null
  const strings = await textIn(archive, DASHBOARD_XLSX_PATHS.STRINGS, DASHBOARD_ZIP_INFLATED_MAX)
  const shared = sharedStringsOf(strings ?? '')
  const targets = targetsOf(relations)
  const parts: string[] = []
  let room = DASHBOARD_ASK_DOCUMENT_CHARS_MAX
  let sheets = 0
  for (const match of workbook.matchAll(DASHBOARD_XLSX_SHEET_TAG)) {
    if (room <= 0 || archive.left <= 0 || sheets >= DASHBOARD_XLSX_SHEETS_MAX) break
    sheets += 1
    const name = xmlText(DASHBOARD_XLSX_NAME.exec(match[0])?.[1] ?? '')
    const target = targets.get(DASHBOARD_XLSX_RELATION_ID.exec(match[0])?.[1] ?? '')
    const xml = target ? await textIn(archive, target, DASHBOARD_ZIP_INFLATED_MAX) : null
    if (xml === null) continue
    const text = `${dashboardAskSheetHead(name)}${DASHBOARD_ASK_LINE_BREAK}${sheetText(xml, shared, room)}`
    parts.push(text)
    room -= text.length
  }
  return parts
    .join(`${DASHBOARD_ASK_LINE_BREAK}${DASHBOARD_ASK_LINE_BREAK}`)
    .slice(0, DASHBOARD_ASK_DOCUMENT_CHARS_MAX)
}

const pdfText = async (bytes: Uint8Array): Promise<string | null> => {
  try {
    const { extractText, getDocumentProxy } = await import('unpdf')
    const document = await getDocumentProxy(new Uint8Array(bytes))
    try {
      const last = Math.min(document.numPages, DASHBOARD_ASK_PDF_PAGES_MAX)
      const until = performance.now() + DASHBOARD_ASK_PDF_READ_MS
      const pages: string[] = []
      let room = DASHBOARD_ASK_DOCUMENT_CHARS_MAX
      for (let page = 1; page <= last && room > 0 && performance.now() < until; page += 1) {
        const { text } = await extractText(document, { mergePages: false, pages: [page] })
        const shown = `${dashboardAskPdfPage(page)}${DASHBOARD_ASK_LINE_BREAK}${text.join('').trim()}`
        pages.push(shown)
        room -= shown.length
      }
      return pages
        .join(`${DASHBOARD_ASK_LINE_BREAK}${DASHBOARD_ASK_LINE_BREAK}`)
        .slice(0, DASHBOARD_ASK_DOCUMENT_CHARS_MAX)
    } finally {
      await document.loadingTask.destroy()
    }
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
