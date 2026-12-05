import { DASHBOARD_BASE64_CHUNK } from '@/constants/dashboard-lists'
import type { DashboardAttachment } from '@/types/interfaces/dashboard-lists'

export const dashboardBase64 = (bytes: Uint8Array): string => {
  let binary = ''
  for (let start = 0; start < bytes.length; start += DASHBOARD_BASE64_CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(start, start + DASHBOARD_BASE64_CHUNK))
  }
  return btoa(binary)
}

export const dashboardAttachmentsOf = async (
  files: File[] | undefined,
): Promise<DashboardAttachment[] | undefined> => {
  if (!files || files.length === 0) return undefined
  return Promise.all(
    files.map(async (file) => ({
      filename: file.name,
      content: dashboardBase64(new Uint8Array(await file.arrayBuffer())),
      contentType: file.type || undefined,
    })),
  )
}
