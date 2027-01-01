import {
  HOMEPAGE_STARS_QUERY_KEY,
  HOMEPAGE_STARS_STALE_MS,
  HOMEPAGE_STARS_STORAGE_KEY,
} from '@/constants/homepage'
import { homepageKeptStars, homepageStars } from '@/lib/homepage-stars'
import { useHydrated } from '@repo/ui/hooks/use-hydrated'
import { useLocalStorageValue } from '@repo/ui/hooks/use-local-storage-value'
import { useQuery } from '@tanstack/react-query'

export function useHomepageStars(): number | null {
  const hydrated = useHydrated()
  const kept = homepageKeptStars(useLocalStorageValue(HOMEPAGE_STARS_STORAGE_KEY))
  const query = useQuery({
    queryKey: HOMEPAGE_STARS_QUERY_KEY,
    queryFn: homepageStars,
    staleTime: HOMEPAGE_STARS_STALE_MS,
    retry: false,
    refetchOnWindowFocus: false,
  })

  return hydrated ? (query.data ?? kept?.count ?? null) : null
}
