import { HomepageMarkAmazonSes } from '@/components/homepage/homepage-mark-amazon-ses'
import { HomepageMarkCloudflare } from '@/components/homepage/homepage-mark-cloudflare'
import { HomepageMarkEngine } from '@/components/homepage/homepage-mark-engine'
import { HomepageMarkOpenEmail } from '@/components/homepage/homepage-mark-open-email'
import { HomepageMarkPlatform } from '@/components/homepage/homepage-mark-platform'
import { DOCS_WAY_HEADS } from '@/constants/docs-way-heads'
import type { HomepageIcon } from '@/types/types/homepage'
import { Plugs } from '@phosphor-icons/react'

export const DOCS_WAY_ICONS: Record<string, HomepageIcon> = {
  [DOCS_WAY_HEADS.ENGINE.slug]: HomepageMarkEngine,
  [DOCS_WAY_HEADS.PLATFORM.slug]: HomepageMarkPlatform,
  [DOCS_WAY_HEADS.OPENEMAIL.slug]: HomepageMarkOpenEmail,
  [DOCS_WAY_HEADS.CLOUDFLARE.slug]: HomepageMarkCloudflare,
  [DOCS_WAY_HEADS.AMAZON_SES.slug]: HomepageMarkAmazonSes,
  [DOCS_WAY_HEADS.SMTP.slug]: Plugs,
}
