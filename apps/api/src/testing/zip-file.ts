import {
  DASHBOARD_ZIP_DEFLATED,
  DASHBOARD_ZIP_END,
  DASHBOARD_ZIP_END_SIZE,
  DASHBOARD_ZIP_ENTRY,
  DASHBOARD_ZIP_ENTRY_SIZE,
  DASHBOARD_ZIP_FORMAT,
  DASHBOARD_ZIP_LOCAL,
  DASHBOARD_ZIP_LOCAL_SIZE,
  DASHBOARD_ZIP_STORED,
} from '#api/constants/dashboard-ask-files'
import type { ZipFileEntry } from '#api/types/interfaces/zip-file'

const packed = async (raw: Uint8Array<ArrayBuffer>): Promise<Uint8Array<ArrayBuffer>> =>
  new Uint8Array(
    await new Response(
      new Blob([raw]).stream().pipeThrough(new CompressionStream(DASHBOARD_ZIP_FORMAT)),
    ).arrayBuffer(),
  )

export const zipFileOf = async (files: ZipFileEntry[]): Promise<Uint8Array> => {
  const encoder = new TextEncoder()
  const locals: Uint8Array[] = []
  const centrals: Uint8Array[] = []
  let offset = 0
  for (const file of files) {
    const raw = encoder.encode(file.content)
    const data = file.stored ? raw : await packed(raw)
    const method = file.stored ? DASHBOARD_ZIP_STORED : DASHBOARD_ZIP_DEFLATED
    const label = encoder.encode(file.name)
    const local = new Uint8Array(DASHBOARD_ZIP_LOCAL_SIZE + label.length + data.length)
    const head = new DataView(local.buffer)
    head.setUint32(0, DASHBOARD_ZIP_LOCAL, true)
    head.setUint16(8, method, true)
    head.setUint32(18, data.length, true)
    head.setUint32(22, raw.length, true)
    head.setUint16(26, label.length, true)
    local.set(label, DASHBOARD_ZIP_LOCAL_SIZE)
    local.set(data, DASHBOARD_ZIP_LOCAL_SIZE + label.length)
    const central = new Uint8Array(DASHBOARD_ZIP_ENTRY_SIZE + label.length)
    const entry = new DataView(central.buffer)
    entry.setUint32(0, DASHBOARD_ZIP_ENTRY, true)
    entry.setUint16(10, method, true)
    entry.setUint32(20, data.length, true)
    entry.setUint32(24, raw.length, true)
    entry.setUint16(28, label.length, true)
    entry.setUint32(42, offset, true)
    central.set(label, DASHBOARD_ZIP_ENTRY_SIZE)
    locals.push(local)
    centrals.push(central)
    offset += local.length
  }
  const end = new Uint8Array(DASHBOARD_ZIP_END_SIZE)
  const tail = new DataView(end.buffer)
  tail.setUint32(0, DASHBOARD_ZIP_END, true)
  tail.setUint16(8, centrals.length, true)
  tail.setUint16(10, centrals.length, true)
  tail.setUint32(12, centrals.reduce((sum, central) => sum + central.length, 0), true)
  tail.setUint32(16, offset, true)
  return new Uint8Array(await new Blob([...locals, ...centrals, end] as BlobPart[]).arrayBuffer())
}
