import {
  CLOUDFLARE_EMAIL_ID_EDGES,
  CLOUDFLARE_EMAIL_ID_HOST,
} from '#api/constants/cloudflare-email'

export const cloudflareMessageIdOf = (given: string): string | null => {
  const id = given.replace(CLOUDFLARE_EMAIL_ID_EDGES, '')
  return id ? `<${id}>` : null
}

export const cloudflareLocalPartOf = (messageId: string): string =>
  messageId.replace(CLOUDFLARE_EMAIL_ID_EDGES, '').replace(CLOUDFLARE_EMAIL_ID_HOST, '')
