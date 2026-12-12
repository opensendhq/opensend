import {
  DASHBOARD_IMAGE_COPY_BUSY,
  DASHBOARD_IMAGE_COPY_DONE,
  DASHBOARD_IMAGE_COPY_DONE_LOCAL,
  DASHBOARD_IMAGE_COPY_IDLE,
  DASHBOARD_IMAGE_COPY_KEY,
  DASHBOARD_IMAGE_COPY_STATES,
  DASHBOARD_IMAGE_GONE,
  DASHBOARD_IMAGE_LIBRARY_QUERY,
  DASHBOARD_IMAGE_SETTLE_MS,
  DASHBOARD_IMAGE_UNKNOWN,
} from '@/constants/dashboard-images'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { imageCopyReaches } from '@/lib/dashboard-images'
import { dashboardFailureText } from '@/lib/dashboard-toasts'
import type { DashboardImageCopy } from '@/types/interfaces/dashboard-images'
import { DASHBOARD_IMAGE_STATUSES } from '@repo/api/constants/dashboard-images'
import { useDashboard, useDashboardClient } from '@repo/client/providers/dashboard-provider'
import { useDebouncedValue } from '@repo/ui/hooks/use-debounced-value'
import { useQuery, useQueryClient } from '@tanstack/react-query'

export function useDashboardDesignImage(address: string | null): DashboardImageCopy {
  const api = useDashboard()
  const client = useDashboardClient()
  const queryClient = useQueryClient()
  const workspace = useDashboardWorkspace()
  const workspaceId = workspace.data?.id ?? ''
  const settled = useDebouncedValue(address, DASHBOARD_IMAGE_SETTLE_MS)
  const library = useQuery(
    api.images.list.queryOptions(DASHBOARD_IMAGE_LIBRARY_QUERY, { enabled: address !== null }),
  )
  const held =
    address === null ? undefined : library.data?.data.find((image) => image.source === address)
  const known = held !== undefined
  const done = (url: string | null | undefined): DashboardImageCopy => ({
    ...(imageCopyReaches(url) ? DASHBOARD_IMAGE_COPY_DONE : DASHBOARD_IMAGE_COPY_DONE_LOCAL),
    url: url ?? null,
  })
  const steady = address !== null && settled === address
  const copy = useQuery({
    queryKey: [DASHBOARD_IMAGE_COPY_KEY, workspaceId, settled ?? ''],
    queryFn: async () => {
      const image = await client.images.add.mutate({ url: settled ?? '' })
      queryClient.setQueryData(api.images.get.queryKey({ id: image.id }), image)
      const listed = queryClient
        .getQueryData(api.images.list.queryKey(DASHBOARD_IMAGE_LIBRARY_QUERY))
        ?.data.some((held) => held.source === image.source)
      if (!listed) void queryClient.invalidateQueries(api.images.list.pathFilter())
      return image
    },
    enabled: steady && workspaceId !== '',
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: Number.POSITIVE_INFINITY,
    retry: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  })
  const followed = steady ? (copy.data?.id ?? '') : ''
  const live = useQuery(
    api.images.get.queryOptions(
      { id: followed },
      {
        enabled: followed !== '',
        retry: false,
        staleTime: DASHBOARD_LIVE_MS.FAST,
        refetchInterval: (query) =>
          query.state.data?.status === DASHBOARD_IMAGE_STATUSES.PENDING
            ? DASHBOARD_LIVE_MS.FAST
            : DASHBOARD_LIVE_MS.SLOW,
      },
    ),
  )
  const retry = (): void => void copy.refetch()

  if (address === null || !library.isFetched) return DASHBOARD_IMAGE_COPY_IDLE
  if (known) return done(held.url)
  if (!steady) return DASHBOARD_IMAGE_COPY_BUSY
  if (copy.isFetching) return DASHBOARD_IMAGE_COPY_BUSY
  if (copy.isError) {
    return {
      state: DASHBOARD_IMAGE_COPY_STATES.FAILED,
      reason: dashboardFailureText(copy.error),
      reaches: true,
      url: null,
      retry,
    }
  }
  if (!copy.data) return DASHBOARD_IMAGE_COPY_BUSY
  if (live.isError) {
    return {
      state: DASHBOARD_IMAGE_COPY_STATES.FAILED,
      reason: DASHBOARD_IMAGE_GONE(),
      reaches: true,
      url: null,
      retry,
    }
  }
  const image = live.data ?? copy.data
  if (image.status === DASHBOARD_IMAGE_STATUSES.READY) return done(image.url)
  if (image.status === DASHBOARD_IMAGE_STATUSES.PENDING) return DASHBOARD_IMAGE_COPY_BUSY
  return {
    state: DASHBOARD_IMAGE_COPY_STATES.FAILED,
    reason: image.reason ?? DASHBOARD_IMAGE_UNKNOWN(),
    reaches: true,
    url: null,
    retry,
  }
}
