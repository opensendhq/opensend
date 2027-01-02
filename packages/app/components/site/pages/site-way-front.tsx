import { SiteEndStrip } from '@/components/site/site-end-strip'
import { siteSendingWayOf } from '@/constants/site-sending'
import type { SiteWayFrontProps } from '@/types/interfaces/site-way'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'

export function SiteWayFront({ id }: SiteWayFrontProps) {
  const way = siteSendingWayOf(id)

  if (!way?.to) return null

  return (
    <SiteEndStrip line={m['site.way.frontLine']()}>
      <MoreLink to={way.to}>{m['site.way.frontLink']()}</MoreLink>
    </SiteEndStrip>
  )
}
