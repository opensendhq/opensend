import {
  HOMEPAGE_GITHUB_HEADERS,
  HOMEPAGE_REPOSITORY_MISSING_STATUS,
  HOMEPAGE_STARS_FORMAT,
  HOMEPAGE_STARS_KEEP_MS,
  HOMEPAGE_STARS_STORAGE_KEY,
} from '@/constants/homepage'
import type { HomepageKeptStars, HomepageRepository } from '@/types/interfaces/homepage'
import { GITHUB_API_ORIGIN } from '@repo/api/constants/open-source'
import { fillPath } from '@repo/api/constants/paths'
import {
  PRODUCT_NAME,
  PRODUCT_REPOSITORY_NAME,
  PRODUCT_REPOSITORY_OWNER,
} from '@repo/api/constants/product-config'
import { GITHUB_API_PATHS } from '@repo/api/constants/vendor-paths'
import { m } from '@repo/messages/paraglide/messages'
import { getLocale } from '@repo/messages/paraglide/runtime'
import { writeLocalStorage } from '@repo/ui/lib/local-storage-value'

export const homepageKeptStars = (kept: string | null): HomepageKeptStars | null => {
  if (!kept) return null
  try {
    const parsed: unknown = JSON.parse(kept)
    if (typeof parsed !== 'object' || parsed === null) return null
    const count: unknown = Reflect.get(parsed, 'count')
    const at: unknown = Reflect.get(parsed, 'at')
    return typeof count === 'number' && typeof at === 'number' ? { count, at } : null
  } catch {
    return null
  }
}

const keptNow = (): HomepageKeptStars | null => {
  try {
    return homepageKeptStars(localStorage.getItem(HOMEPAGE_STARS_STORAGE_KEY))
  } catch {
    return null
  }
}

const keep = (count: number): number => {
  const kept: HomepageKeptStars = { count, at: Date.now() }
  writeLocalStorage(HOMEPAGE_STARS_STORAGE_KEY, JSON.stringify(kept))
  return count
}

export const homepageStars = async (): Promise<number | null> => {
  const kept = keptNow()
  if (kept && Date.now() - kept.at < HOMEPAGE_STARS_KEEP_MS) return kept.count
  const path = fillPath(GITHUB_API_PATHS.REPOSITORY, {
    owner: PRODUCT_REPOSITORY_OWNER,
    repo: PRODUCT_REPOSITORY_NAME,
  })
  try {
    const response = await fetch(`${GITHUB_API_ORIGIN}${path}`, {
      headers: HOMEPAGE_GITHUB_HEADERS,
    })
    if (response.status === HOMEPAGE_REPOSITORY_MISSING_STATUS) return null
    if (!response.ok) return kept?.count ?? null
    const repository = (await response.json()) as HomepageRepository
    return typeof repository.stargazers_count === 'number'
      ? keep(repository.stargazers_count)
      : (kept?.count ?? null)
  } catch {
    return kept?.count ?? null
  }
}

export const homepageStarsLabel = (stars: number): string =>
  new Intl.NumberFormat(getLocale(), HOMEPAGE_STARS_FORMAT).format(stars)

export const homepageStarsSpoken = (stars: number | null): string =>
  stars === null
    ? m['homepage.github.label']({ product: PRODUCT_NAME })
    : m['homepage.github.stars']({ product: PRODUCT_NAME, count: homepageStarsLabel(stars) })
