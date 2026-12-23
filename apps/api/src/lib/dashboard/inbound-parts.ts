import {
  DASHBOARD_INBOUND_DISPOSITIONS,
  DASHBOARD_INBOUND_NAME_MAX,
} from '#api/constants/dashboard-inbound'
import {
  DASHBOARD_MIME_ANGLES,
  DASHBOARD_MIME_ATTACHMENT,
  DASHBOARD_MIME_BLANK_END,
  DASHBOARD_MIME_BODY_LINE_KEPT,
  DASHBOARD_MIME_BOUNDARY,
  DASHBOARD_MIME_COMMENT_CLOSE,
  DASHBOARD_MIME_COMMENT_OPEN,
  DASHBOARD_MIME_CONTENT_ID_MAX,
  DASHBOARD_MIME_CR,
  DASHBOARD_MIME_DEFAULT_TYPE,
  DASHBOARD_MIME_DEPTH_MAX,
  DASHBOARD_MIME_DIGEST,
  DASHBOARD_MIME_DIGEST_TYPE,
  DASHBOARD_MIME_ENCODED_WORD,
  DASHBOARD_MIME_ESCAPE,
  DASHBOARD_MIME_FILENAME,
  DASHBOARD_MIME_FOLDED,
  DASHBOARD_MIME_HEADER_NAMES,
  DASHBOARD_MIME_HEADER_SEPARATOR,
  DASHBOARD_MIME_HEADERS_MAX,
  DASHBOARD_MIME_HYPHEN,
  DASHBOARD_MIME_LF,
  DASHBOARD_MIME_LINE_PIECE,
  DASHBOARD_MIME_MULTIPART,
  DASHBOARD_MIME_NAME,
  DASHBOARD_MIME_NODES_MAX,
  DASHBOARD_MIME_PARAM_EQUALS,
  DASHBOARD_MIME_PARAM_SEPARATOR,
  DASHBOARD_MIME_PLAIN,
  DASHBOARD_MIME_QUOTE,
  DASHBOARD_MIME_SLASH,
  DASHBOARD_MIME_SPACE,
  DASHBOARD_MIME_STAR,
  DASHBOARD_MIME_TAB,
  DASHBOARD_MIME_TEXT_TYPES,
} from '#api/constants/dashboard-mime'
import { valuesOf } from '#api/constants/sets'
import type {
  DashboardInboundFile,
  DashboardInboundPart,
  DashboardInboundPartsRead,
} from '#api/types/interfaces/dashboard-inbound'
import type {
  DashboardMimeField,
  DashboardMimeNode,
  DashboardMimeScan,
} from '#api/types/interfaces/dashboard-mime'
import type { DashboardInboundDisposition } from '#api/types/types/dashboard-inbound'

const blankNode = (parent: DashboardMimeNode | null): DashboardMimeNode => ({
  parent,
  depth: parent ? parent.depth + 1 : 0,
  header: true,
  done: false,
  digest: false,
  lines: [],
  children: [],
  settled: 0,
})

const childOf = (scan: DashboardMimeScan, parent: DashboardMimeNode): DashboardMimeNode => {
  const node = blankNode(parent)
  scan.nodes += 1
  if (scan.nodes > DASHBOARD_MIME_NODES_MAX || node.depth > DASHBOARD_MIME_DEPTH_MAX) {
    scan.failed = true
  }
  parent.children.push(node)
  return node
}

const scanOf = (): DashboardMimeScan => {
  const root = blankNode(null)
  return {
    root,
    current: root,
    boundaries: [],
    parts: [],
    headerBytes: 0,
    nodes: 1,
    line: new Uint8Array(DASHBOARD_MIME_LINE_PIECE),
    kept: 0,
    seen: 0,
    failed: false,
    decoder: new TextDecoder(),
    encoder: new TextEncoder(),
  }
}

const withoutComments = (text: string): string => {
  let out = ''
  let last = ''
  let depth = 0
  let quoted = false
  let escaped = false
  let valued = false
  const keep = (letter: string): void => {
    out += letter
    last = letter
  }
  for (const letter of text) {
    if (escaped) {
      if (depth === 0) keep(letter)
      escaped = false
      continue
    }
    if (letter === DASHBOARD_MIME_ESCAPE) {
      escaped = true
      if (depth === 0) keep(letter)
      continue
    }
    if (letter === DASHBOARD_MIME_QUOTE && depth === 0) {
      quoted = !quoted
      keep(letter)
      continue
    }
    if (!quoted) {
      const opens = !valued || last === '' || DASHBOARD_MIME_BLANK_END.test(last)
      if (letter === DASHBOARD_MIME_COMMENT_OPEN && opens) {
        depth += 1
        continue
      }
      if (letter === DASHBOARD_MIME_COMMENT_CLOSE && depth > 0) {
        depth -= 1
        continue
      }
      if (depth === 0 && letter === DASHBOARD_MIME_PARAM_EQUALS) valued = true
      if (depth === 0 && letter === DASHBOARD_MIME_PARAM_SEPARATOR) valued = false
    }
    if (depth === 0) keep(letter)
  }
  return depth === 0 ? out : text
}

const piecesOf = (text: string): string[] => {
  const pieces: string[] = []
  let piece = ''
  let quoted = false
  let escaped = false
  for (const letter of text) {
    if (escaped) {
      piece += letter
      escaped = false
      continue
    }
    if (letter === DASHBOARD_MIME_ESCAPE && quoted) {
      piece += letter
      escaped = true
      continue
    }
    if (letter === DASHBOARD_MIME_QUOTE) quoted = !quoted
    if (letter === DASHBOARD_MIME_PARAM_SEPARATOR && !quoted) {
      pieces.push(piece)
      piece = ''
      continue
    }
    piece += letter
  }
  pieces.push(piece)
  return pieces
}

const unquoted = (given: string): string => {
  const value = given.trim()
  if (!value.startsWith(DASHBOARD_MIME_QUOTE)) return value
  let out = ''
  let escaped = false
  for (const letter of value.slice(1)) {
    if (escaped) {
      out += letter
      escaped = false
      continue
    }
    if (letter === DASHBOARD_MIME_ESCAPE) {
      escaped = true
      continue
    }
    if (letter === DASHBOARD_MIME_QUOTE) break
    out += letter
  }
  return out
}

const fieldOf = (text: string): DashboardMimeField => {
  const [first = '', ...rest] = piecesOf(withoutComments(text))
  const params: Record<string, string> = {}
  let starred = false
  for (const piece of rest) {
    const at = piece.indexOf(DASHBOARD_MIME_PARAM_EQUALS)
    if (at < 0) continue
    const name = piece.slice(0, at).trim().toLowerCase()
    if (name.includes(DASHBOARD_MIME_STAR)) starred = true
    if (!name || Object.hasOwn(params, name)) continue
    params[name] = unquoted(piece.slice(at + 1))
  }
  return { value: first.trim().toLowerCase(), params, starred }
}

const contentIdOf = (given: string | undefined): string | null => {
  const id = (given ?? '').trim().replace(DASHBOARD_MIME_ANGLES, '').trim()
  return id ? id.slice(0, DASHBOARD_MIME_CONTENT_ID_MAX) : null
}

const dispositionOf = (value: string): DashboardInboundDisposition | null =>
  valuesOf(DASHBOARD_INBOUND_DISPOSITIONS).find((known) => known === value) ?? null

const fieldsOf = (node: DashboardMimeNode): Map<string, string> => {
  const logical: string[] = []
  for (const line of node.lines) {
    const last = logical.length - 1
    if (last >= 0 && DASHBOARD_MIME_FOLDED.test(line)) logical[last] += line
    else logical.push(line)
  }
  const wanted = valuesOf(DASHBOARD_MIME_HEADER_NAMES)
  const fields = new Map<string, string>()
  for (const line of logical) {
    const at = line.indexOf(DASHBOARD_MIME_HEADER_SEPARATOR)
    const key = (at < 0 ? line : line.slice(0, at)).trim().toLowerCase()
    if (!wanted.some((name) => name === key) || fields.has(key)) continue
    fields.set(key, at < 0 ? '' : line.slice(at + 1).trim())
  }
  return fields
}

const headersEnded = (scan: DashboardMimeScan, node: DashboardMimeNode): void => {
  node.header = false
  const fields = fieldsOf(node)
  node.lines = []
  const typed = fields.get(DASHBOARD_MIME_HEADER_NAMES.TYPE)
  const type = typed === undefined ? null : fieldOf(typed)
  const value =
    type?.value ??
    (node.parent?.digest ? DASHBOARD_MIME_DIGEST_TYPE : DASHBOARD_MIME_DEFAULT_TYPE)
  if (DASHBOARD_MIME_MULTIPART.test(value)) {
    node.digest = value.slice(value.indexOf(DASHBOARD_MIME_SLASH) + 1) === DASHBOARD_MIME_DIGEST
    const boundary = type?.params[DASHBOARD_MIME_BOUNDARY]
    if (boundary) scan.boundaries.push({ value: scan.encoder.encode(boundary), node })
    return
  }
  const disposition = fieldOf(fields.get(DASHBOARD_MIME_HEADER_NAMES.DISPOSITION) ?? '')
  if (disposition.value !== DASHBOARD_MIME_ATTACHMENT && DASHBOARD_MIME_TEXT_TYPES.includes(value)) {
    return
  }
  const filename =
    disposition.params[DASHBOARD_MIME_FILENAME] || type?.params[DASHBOARD_MIME_NAME] || null
  scan.parts.push({
    type: value,
    filename,
    plainName:
      filename !== null &&
      !disposition.starred &&
      !type?.starred &&
      DASHBOARD_MIME_PLAIN.test(filename) &&
      !filename.includes(DASHBOARD_MIME_ENCODED_WORD),
    contentId: contentIdOf(fields.get(DASHBOARD_MIME_HEADER_NAMES.ID)),
    disposition: dispositionOf(disposition.value),
  })
}

const settleChildren = (scan: DashboardMimeScan, node: DashboardMimeNode): void => {
  while (node.settled < node.children.length) {
    const child = node.children[node.settled]
    node.settled += 1
    if (child) settle(scan, child)
  }
}

const settle = (scan: DashboardMimeScan, node: DashboardMimeNode): void => {
  if (node.done) return
  if (node.header) headersEnded(scan, node)
  const own = scan.boundaries.findLastIndex((entry) => entry.node === node)
  if (own >= 0) scan.boundaries.splice(own, 1)
  settleChildren(scan, node)
  node.done = true
}

const boundaryAt = (scan: DashboardMimeScan, line: Uint8Array): boolean => {
  if (scan.boundaries.length === 0 || line.length <= 2) return false
  if (line[0] !== DASHBOARD_MIME_HYPHEN || line[1] !== DASHBOARD_MIME_HYPHEN) return false
  for (let index = scan.boundaries.length - 1; index >= 0; index -= 1) {
    const entry = scan.boundaries[index]
    if (!entry || line.length < entry.value.length + 2) continue
    if (!entry.value.every((byte, at) => line[at + 2] === byte)) continue
    const closing =
      line.length >= entry.value.length + 4 &&
      line[entry.value.length + 2] === DASHBOARD_MIME_HYPHEN &&
      line[entry.value.length + 3] === DASHBOARD_MIME_HYPHEN
    const rest = line.subarray(entry.value.length + (closing ? 4 : 2))
    if (!rest.every((byte) => byte === DASHBOARD_MIME_SPACE || byte === DASHBOARD_MIME_TAB)) {
      continue
    }
    if (closing) {
      settle(scan, entry.node)
      scan.current = entry.node.parent ?? scan.root
    } else {
      settleChildren(scan, entry.node)
      scan.current = childOf(scan, entry.node)
    }
    return true
  }
  return false
}

const lineEnded = (scan: DashboardMimeScan): void => {
  const whole = scan.seen === scan.kept
  let end = scan.kept
  while (whole && end > 0 && scan.line[end - 1] === DASHBOARD_MIME_CR) end -= 1
  const line = scan.line.subarray(0, end)
  scan.kept = 0
  scan.seen = 0
  if (whole && boundaryAt(scan, line)) return
  const node = scan.current
  if (!node.header) return
  if (!whole) {
    scan.failed = true
    return
  }
  if (line.length === 0) {
    headersEnded(scan, node)
    return
  }
  scan.headerBytes += line.length
  if (scan.headerBytes > DASHBOARD_MIME_HEADERS_MAX) {
    scan.failed = true
    return
  }
  node.lines.push(scan.decoder.decode(line))
}

const keep = (scan: DashboardMimeScan, chunk: Uint8Array, from: number, to: number): void => {
  const room = (scan.current.header ? DASHBOARD_MIME_LINE_PIECE : DASHBOARD_MIME_BODY_LINE_KEPT) - scan.kept
  const taken = Math.max(0, Math.min(room, to - from))
  if (taken > 0) scan.line.set(chunk.subarray(from, from + taken), scan.kept)
  scan.kept += taken
  scan.seen += to - from
}

const consume = (scan: DashboardMimeScan, chunk: Uint8Array): void => {
  let position = 0
  while (position < chunk.length && !scan.failed) {
    const feed = chunk.indexOf(DASHBOARD_MIME_LF, position)
    keep(scan, chunk, position, feed < 0 ? chunk.length : feed)
    if (feed < 0) return
    lineEnded(scan)
    position = feed + 1
  }
}

export const inboundPartsOf = async (
  body: ReadableStream<Uint8Array>,
  limit: number,
): Promise<DashboardInboundPartsRead> => {
  const reader = body.getReader()
  const scan = scanOf()
  let read = 0
  try {
    for (let part = await reader.read(); !part.done; part = await reader.read()) {
      read += part.value.byteLength
      if (read > limit) scan.failed = true
      if (!scan.failed) consume(scan, part.value)
      if (scan.failed) {
        await reader.cancel().catch(() => undefined)
        return { parts: null, retry: false }
      }
    }
  } catch {
    await reader.cancel().catch(() => undefined)
    return { parts: null, retry: true }
  }
  if (scan.seen > 0) lineEnded(scan)
  settle(scan, scan.root)
  return scan.failed ? { parts: null, retry: false } : { parts: scan.parts, retry: false }
}

export const inboundPartsFit = (
  parts: DashboardInboundPart[],
  files: DashboardInboundFile[],
  count: number,
): boolean =>
  parts.length === count &&
  files.every((file, index) => {
    const part = parts[index]
    if (!part) return false
    const type = file.mimeType.trim().toLowerCase()
    const typed = part.type === '' || part.type.slice(0, DASHBOARD_INBOUND_NAME_MAX) === type
    const named =
      !part.plainName ||
      part.filename === null ||
      part.filename.slice(0, DASHBOARD_INBOUND_NAME_MAX) === file.filename
    return typed && named
  })
