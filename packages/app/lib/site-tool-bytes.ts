import {
  SITE_TOOL_BASE64_CHUNK,
  SITE_TOOL_BASE64_DASH,
  SITE_TOOL_BASE64_UNDERSCORE,
  SITE_TOOL_HEX,
  SITE_TOOL_HEX_BASE,
} from '@/constants/site-tool-bytes'
import type { SiteToolBytes } from '@/types/types/site-tool-bytes'

export const bytesOfText = (text: string): SiteToolBytes => new TextEncoder().encode(text)

export const base64Of = (bytes: Uint8Array): string => {
  let binary = ''
  for (let at = 0; at < bytes.length; at += SITE_TOOL_BASE64_CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(at, at + SITE_TOOL_BASE64_CHUNK))
  }
  return btoa(binary)
}

export const bytesOfBase64 = (text: string): SiteToolBytes | null => {
  try {
    const binary = atob(
      text.replace(SITE_TOOL_BASE64_DASH, '+').replace(SITE_TOOL_BASE64_UNDERSCORE, '/'),
    )
    const bytes = new Uint8Array(binary.length)
    for (let at = 0; at < binary.length; at += 1) bytes[at] = binary.charCodeAt(at)
    return bytes
  } catch {
    return null
  }
}

export const hexOf = (bytes: Uint8Array): string =>
  Array.from(bytes, (byte) => byte.toString(SITE_TOOL_HEX_BASE).padStart(2, '0')).join('')

export const bytesOfHex = (text: string): SiteToolBytes | null => {
  if (!text || !SITE_TOOL_HEX.test(text)) return null
  const bytes = new Uint8Array(text.length / 2)
  for (let at = 0; at < bytes.length; at += 1) {
    bytes[at] = Number.parseInt(text.slice(at * 2, at * 2 + 2), SITE_TOOL_HEX_BASE)
  }
  return bytes
}
