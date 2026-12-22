import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_HOSTING_SMTP_SECTION } from '@/constants/docs-hosting'
import { docsPagePath } from '@/constants/docs-nav'
import { HOMEPAGE_DOOR_STEPS } from '@/constants/homepage-send'
import type { HomepageFact } from '@/types/interfaces/homepage'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_SMTP_PORT } from '@repo/api/constants/dashboard-smtp'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_SMTP_API_FEATURE: string = 'email-api'

export const SITE_SMTP_API_PATH: string = fillPath(APP_PATHS.FEATURE, {
  feature: SITE_SMTP_API_FEATURE,
})

export const SITE_SMTP_SETUP_PATH: string = `${docsPagePath(DOCS_HEADS.HOSTING.slug)}#${DOCS_HOSTING_SMTP_SECTION}`

export const SITE_SMTP_WAYS: HomepageFact[] = HOMEPAGE_DOOR_STEPS.map((step) => ({
  id: step.id,
  icon: step.icon,
  title: step.title,
  line: step.line,
}))

export const SITE_SMTP_QUESTIONS = (): FaqEntry[] => [
  { q: m['site.smtp.whenQ'](), a: m['site.smtp.whenA']() },
  { q: m['site.smtp.onlyQ'](), a: m['site.smtp.onlyA']() },
  { q: m['site.smtp.sameQ'](), a: m['site.smtp.sameA']() },
  { q: m['site.smtp.tlsQ'](), a: m['site.smtp.tlsA']({ port: String(DASHBOARD_SMTP_PORT) }) },
]
