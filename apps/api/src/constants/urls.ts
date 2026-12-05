export const LOCAL_NETWORK: RegExp =
  /^(localhost|127\.\d+\.\d+\.\d+|0\.0\.0\.0|\[::1\]|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|[^/:]+\.local)(:|\/|$)/i

export const HTTP_SCHEME_PREFIX: RegExp = /^https?:\/\//i

export const TRAILING_SLASHES: RegExp = /\/+$/

export const LEADING_SLASHES: RegExp = /^\/+/
