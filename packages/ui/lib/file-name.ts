import { FILE_NAME_FALLBACK, FILE_SLUG_BREAKS, FILE_SLUG_EDGES } from '#ui/constants/files'

const pad = (value: number) => String(value).padStart(2, '0')

const fileStamp = (now: Date): string =>
  `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`

const fileSlug = (value: string): string =>
  value.normalize('NFC').toLowerCase().replace(FILE_SLUG_BREAKS, '_').replace(FILE_SLUG_EDGES, '')

export const stampedFileName = (parts: string | readonly string[], extension: string): string => {
  const slugs = (typeof parts === 'string' ? [parts] : parts).map(fileSlug).filter(Boolean)
  const stem = slugs.length ? slugs.join('_') : FILE_NAME_FALLBACK
  return `${stem}_${fileStamp(new Date())}.${extension}`
}
