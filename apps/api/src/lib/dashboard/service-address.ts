import { TRAILING_SLASHES } from '#api/constants/generals'
import {
  SERVICE_LOCAL_HOSTS,
  SERVICE_LOST_FAULTS,
  SERVICE_RETRY_HEADER,
  SERVICE_SECURE_PROTOCOL,
} from '#api/constants/service-address'

export const serviceBaseOf = (given: string | null | undefined, origin: string): string | null => {
  const address = (given ?? '').trim() || origin
  if (!URL.canParse(address)) return null
  const parsed = new URL(address)
  const safe =
    parsed.protocol === SERVICE_SECURE_PROTOCOL ||
    SERVICE_LOCAL_HOSTS.includes(parsed.hostname.toLowerCase())
  return safe ? address.replace(TRAILING_SLASHES, '') : null
}

export const serviceAddressOf = (
  base: string,
  path: string,
  query: Record<string, string> = {},
): string => {
  const url = new URL(`${base}${path}`)
  for (const [name, value] of Object.entries(query)) url.searchParams.set(name, value)
  return url.toString()
}

export const serviceBodyOf = async (answer: Response): Promise<unknown> => {
  const text = await answer.text()
  if (!text) return null
  try {
    return JSON.parse(text) as unknown
  } catch {
    return null
  }
}

export const serviceWaitOf = (
  headers: Headers,
  told: number | null,
  most: number,
): number | null => {
  const named = Number(headers.get(SERVICE_RETRY_HEADER) ?? Number.NaN)
  const seconds = Number.isFinite(named) ? named : (told ?? Number.NaN)
  if (!Number.isFinite(seconds) || seconds < 0) return null
  return Math.min(Math.ceil(seconds), most)
}

export const serviceObject = (given: unknown): Record<string, unknown> =>
  typeof given === 'object' && given !== null && !Array.isArray(given)
    ? (given as Record<string, unknown>)
    : {}

export const serviceText = (given: unknown): string => (typeof given === 'string' ? given : '')

export const serviceAnswerLost = (cause: unknown): boolean =>
  [cause instanceof Error ? cause.name : '', serviceText(serviceObject(cause).code)].some((fault) =>
    SERVICE_LOST_FAULTS.includes(fault),
  )
