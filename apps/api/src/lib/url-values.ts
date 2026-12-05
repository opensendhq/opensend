import { LOCAL_NETWORK, HTTP_SCHEME_PREFIX, TRAILING_SLASHES, LEADING_SLASHES } from '#api/constants/urls'

export const withScheme = (value: string): string => {
  const trimmed = value.trim()
  if (trimmed === '' || HTTP_SCHEME_PREFIX.test(trimmed)) return trimmed

  const bare = trimmed.replace(LEADING_SLASHES, '')
  return `${LOCAL_NETWORK.test(bare) ? 'http' : 'https'}://${bare}`
}

export const publicUrl = (value: string): string => withScheme(value).replace(TRAILING_SLASHES, '')
