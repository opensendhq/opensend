import type { DashboardBytes } from '#api/types/types/dashboard-images'

export const bytesWithin = async (
  body: ReadableStream<Uint8Array>,
  room: number,
): Promise<DashboardBytes | null> => {
  const reader = body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    size += part.value.byteLength
    if (size > room) {
      await reader.cancel().catch(() => undefined)
      return null
    }
    chunks.push(part.value)
  }
  const whole = new Uint8Array(size)
  let at = 0
  for (const chunk of chunks) {
    whole.set(chunk, at)
    at += chunk.byteLength
  }
  return whole
}
