import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_MOVE_GUIDES, DOCS_MOVE_HEADS } from '@/constants/docs-move-heads'
import type { HomepageSiteLink } from '@/types/interfaces/homepage'
import { Signpost } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_MIGRATE_LEDES: Record<string, () => string> = {
  [DOCS_HEADS.RESEND.slug]: () => m['homepage.pages.migrateResendLede'](),
  [DOCS_MOVE_HEADS.SENDGRID.slug]: () => m['homepage.pages.migrateSendgridLede'](),
  [DOCS_MOVE_HEADS.MAILGUN.slug]: () => m['homepage.pages.migrateMailgunLede'](),
  [DOCS_MOVE_HEADS.POSTMARK.slug]: () => m['homepage.pages.migratePostmarkLede'](),
  [DOCS_MOVE_HEADS.MAILCHIMP.slug]: () => m['homepage.pages.migrateMailchimpLede'](),
  [DOCS_MOVE_HEADS.CUSTOMER_IO.slug]: () => m['homepage.pages.migrateCustomerIoLede'](),
}

export const SITE_MIGRATE_HUB: HomepageSiteLink = {
  id: 'migrate',
  title: () => m['homepage.pages.migrateTitle'](),
  lede: () => m['homepage.pages.migrateLede'](),
  menuLine: () => m['homepage.menu.migrateLine'](),
  icon: Signpost,
  to: APP_PATHS.MIGRATE,
}

export const siteMigratePath = (slug: string): string =>
  fillPath(APP_PATHS.MIGRATE_PROVIDER, { provider: slug })

export const SITE_MIGRATE_LINKS: HomepageSiteLink[] = DOCS_MOVE_GUIDES.map((guide) => ({
  id: `migrate-${guide.slug}`,
  name: () => guide.label,
  title: () => m['homepage.pages.migrateFrom']({ provider: guide.label }),
  lede: () => (SITE_MIGRATE_LEDES[guide.slug] ?? SITE_MIGRATE_HUB.lede)(),
  mark: guide.mark,
  to: siteMigratePath(guide.slug),
  parent: SITE_MIGRATE_HUB,
}))
