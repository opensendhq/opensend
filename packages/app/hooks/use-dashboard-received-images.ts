import { DASHBOARD_RECEIVED_LINKS_MS } from '@/constants/dashboard-received-files'
import type { DashboardApiInbound } from '@/types/types/dashboard-api'
import { DASHBOARD_INBOUND_FILE_STATES } from '@repo/api/constants/dashboard-inbound'
import { inboundImageResolver, inboundNamesImages } from '@repo/api/inbound-images'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import type { EmailFrameImages } from '@repo/ui/types/types/mail'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useRef } from 'react'

export function useDashboardReceivedImages(
  email: DashboardApiInbound | undefined,
): EmailFrameImages | undefined {
  const api = useDashboard()
  const stored = (email?.files ?? [])
    .filter((file) => file.state === DASHBOARD_INBOUND_FILE_STATES.STORED)
    .map((file) => file.id)
    .join(' ')
  const wanted = Boolean(email && stored && inboundNamesImages(email.html))
  const links = useQuery(
    api.inbound.attachments.queryOptions(
      { id: email?.id ?? '' },
      {
        enabled: wanted,
        staleTime: DASHBOARD_RECEIVED_LINKS_MS,
        refetchInterval: wanted ? DASHBOARD_RECEIVED_LINKS_MS : false,
      },
    ),
  )
  const seen = useRef(stored)
  const { refetch } = links
  useEffect(() => {
    if (seen.current === stored) return
    seen.current = stored
    if (wanted) void refetch()
  }, [stored, wanted, refetch])
  return useMemo(
    () => (links.data ? inboundImageResolver(links.data.data) : undefined),
    [links.data],
  )
}
