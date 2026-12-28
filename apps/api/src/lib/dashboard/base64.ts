import { DASHBOARD_BASE64_CHUNK } from '#api/constants/dashboard-emails'

export const base64Of = (bytes: Uint8Array): string => {
  let binary = ''
  for (let at = 0; at < bytes.length; at += DASHBOARD_BASE64_CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(at, at + DASHBOARD_BASE64_CHUNK))
  }
  return btoa(binary)
}
