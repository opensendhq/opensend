import {
  SITE_PAGE_DAYS_DAY_LENGTH,
  SITE_PAGE_DAYS_DIGEST,
  SITE_PAGE_DAYS_DIGEST_LENGTH,
  SITE_PAGE_DAYS_WAIT_MS,
} from '@/constants/site-page-days'
import type { SitePageDay, SitePageDays } from '@/types/interfaces/site-page-days'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { createHash } from 'node:crypto'

const isPageDay = (value: unknown): value is SitePageDay =>
  typeof value === 'object' &&
  value !== null &&
  'digest' in value &&
  typeof value.digest === 'string' &&
  'day' in value &&
  (value.day === null || typeof value.day === 'string')

export const sitePageDigest = (text: string): string =>
  createHash(SITE_PAGE_DAYS_DIGEST)
    .update(text)
    .digest('hex')
    .slice(0, SITE_PAGE_DAYS_DIGEST_LENGTH)

export const sitePageDaysRead = (value: unknown): Record<string, SitePageDay> | null => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
  const held = Object.entries(value)
  return held.length > 0 && held.every(([, entry]) => isPageDay(entry))
    ? Object.fromEntries(held)
    : null
}

export const sitePageDaysHeld = async (
  origin: string,
): Promise<Record<string, SitePageDay> | null> => {
  try {
    const answer = await fetch(`${origin}${APP_PATHS.PAGE_DAYS}`, {
      signal: AbortSignal.timeout(SITE_PAGE_DAYS_WAIT_MS),
    })
    return answer.ok ? sitePageDaysRead(await answer.json()) : null
  } catch {
    return null
  }
}

export const sitePageDays = (
  digests: Record<string, string>,
  held: Record<string, SitePageDay> | null,
  now: Date,
): SitePageDays => {
  const today = now.toISOString().slice(0, SITE_PAGE_DAYS_DAY_LENGTH)
  const moved = Object.keys(digests).filter((path) => held && held[path]?.digest !== digests[path])
  const gone = Object.keys(held ?? {}).filter((path) => !(path in digests))
  const days = Object.fromEntries(
    Object.entries(digests).map(([path, digest]) => [
      path,
      { digest, day: moved.includes(path) ? today : (held?.[path]?.day ?? null) },
    ]),
  )
  return { days, changed: [...moved, ...gone] }
}
