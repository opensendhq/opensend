import { SiteEndStrip } from '@/components/site/site-end-strip'
import { siteSendingWayOf } from '@/constants/site-sending'
import type { SiteWayFrontProps } from '@/types/interfaces/site-way'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'

export function SiteWayFront({ id }: SiteWayFrontProps) {
  const way = siteSendingWayOf(id)

  if (!way?.to) return null

  return (
    <SiteEndStrip line={m['site.way.frontLine']({ name: way.name() })}>
      <MoreLink to={way.to}>
        {m['site.way.frontLink']({ product: PRODUCT_NAME, name: way.name() })}
      </MoreLink>
    </SiteEndStrip>
  )
}
