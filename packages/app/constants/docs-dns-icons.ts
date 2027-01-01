import { HomepageMarkAmazonSes } from '@/components/homepage/homepage-mark-amazon-ses'
import { DOCS_DNS_HEADS_CLOUDS } from '@/constants/docs-dns-heads-clouds'
import type { HomepageIcon } from '@/types/types/homepage'
import { GlobeSimple } from '@phosphor-icons/react'

export const DOCS_DNS_ICON: HomepageIcon = GlobeSimple

export const DOCS_DNS_ICONS: Record<string, HomepageIcon> = {
  [DOCS_DNS_HEADS_CLOUDS['route-53'].slug]: HomepageMarkAmazonSes,
}
