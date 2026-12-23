import { DASHBOARD_SERVER_CLOUDFLARE_NAME } from '@/constants/dashboard-server'
import { docsTable } from '@/constants/docs'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_HOSTING_PLATFORM_SECTION } from '@/constants/docs-hosting'
import { docsPagePath } from '@/constants/docs-nav'
import { SITE_SETTING_SENDER } from '@/constants/site'
import { SITE_SELF_HOST_ENV } from '@/constants/site-self-host-env'
import { siteSettingTokens } from '@/lib/site-setting-tokens'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { DocsBlock } from '@/types/types/docs'
import {
  Buildings,
  CalendarX,
  ClockCountdown,
  DownloadSimple,
  Globe,
  Key,
  ListChecks,
  Lock,
  PaperPlaneTilt,
  Prohibit,
  Pulse,
  ShieldSlash,
  UsersThree,
} from '@phosphor-icons/react'
import {
  APP_API_ORIGIN,
  APP_KEY_PREFIX,
  APP_NAME,
  APP_SLUG,
} from '@repo/api/constants/app-config'
import {
  DASHBOARD_PLATFORM_KEY_SCOPES,
  DASHBOARD_PLATFORM_OWNER_SCOPES,
} from '@repo/api/constants/dashboard-platform'
import { DASHBOARD_PLATFORM_TENANCIES } from '@repo/api/constants/dashboard-sets'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { TOKEN_KINDS } from '@repo/ui/constants/docs'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_PLATFORM_DOCS: string = `${docsPagePath(DOCS_HEADS.HOSTING.slug)}#${DOCS_HOSTING_PLATFORM_SECTION}`

export const SITE_PLATFORM_ENV_PREFIX: string = APP_SLUG.toUpperCase()

export const SITE_PLATFORM_ENV_KEY: string = `${SITE_PLATFORM_ENV_PREFIX}_API_KEY`

export const SITE_PLATFORM_ENV_ADDRESS: string = `${SITE_PLATFORM_ENV_PREFIX}_API_URL`

export const sitePlatformValues = (): PropertyListItem[] => [
  {
    id: 'key',
    label: m['site.platform.valueKey'](),
    tokens: siteSettingTokens(SITE_PLATFORM_ENV_KEY, `${APP_KEY_PREFIX}...`),
  },
  {
    id: 'from',
    label: m['site.platform.valueFrom'](),
    tokens: siteSettingTokens(SITE_SELF_HOST_ENV.MAIL_FROM, SITE_SETTING_SENDER),
  },
  {
    id: 'tenancy',
    label: m['site.platform.valueTenancy'](),
    tokens: siteSettingTokens(
      SITE_SELF_HOST_ENV.PLATFORM_TENANCY,
      DASHBOARD_PLATFORM_TENANCIES.SHARED,
      TOKEN_KINDS.STRING,
    ),
  },
  {
    id: 'address',
    label: m['site.platform.valueAddress'](),
    tokens: siteSettingTokens(SITE_PLATFORM_ENV_ADDRESS, APP_API_ORIGIN),
  },
]

export const SITE_PLATFORM_SCOPE_LINES: Record<string, () => string> = {
  'profiles:write': () => m['site.platform.scopeProfiles']({ platform: APP_NAME }),
  'keys:manage': () => m['site.platform.scopeKeys'](),
  'emails:send': () => m['site.platform.scopeSend'](),
  'domains:read': () => m['site.platform.scopeDomainsRead'](),
  'domains:write': () => m['site.platform.scopeDomainsWrite'](),
  'webhooks:read': () => m['site.platform.scopeWebhooksRead'](),
  'webhooks:write': () => m['site.platform.scopeWebhooksWrite'](),
  'settings:read': () => m['site.platform.scopeSettingsRead'](),
  'settings:write': () => m['site.platform.scopeSettingsWrite'](),
  'emails:read': () => m['site.platform.scopeEmailsRead'](),
}

export const sitePlatformScopes = (): DocsBlock[] => [
  docsTable(
    m['site.platform.scopesTable'](),
    [m['site.platform.scopeHead'](), m['site.platform.scopeWhatHead']()],
    DASHBOARD_PLATFORM_OWNER_SCOPES.map((scope) => [
      `\`${scope}\``,
      SITE_PLATFORM_SCOPE_LINES[scope]?.() ?? '',
    ]),
  ),
]

export const SITE_PLATFORM_FACTS: HomepageFact[] = [
  {
    id: 'key',
    icon: Key,
    title: () => m['site.platform.factKeyTitle'](),
    line: () => m['site.platform.factKeyLine'](),
  },
  {
    id: 'scopes',
    icon: ListChecks,
    title: () =>
      m['site.platform.factScopesTitle']({ count: DASHBOARD_PLATFORM_KEY_SCOPES.length }),
    line: () =>
      m['site.platform.factScopesLine']({
        more: DASHBOARD_PLATFORM_OWNER_SCOPES.length - DASHBOARD_PLATFORM_KEY_SCOPES.length,
      }),
  },
  {
    id: 'workspace',
    icon: UsersThree,
    title: () => m['site.platform.factWorkspaceTitle'](),
    line: () => m['site.platform.factWorkspaceLine'](),
  },
  {
    id: 'sealed',
    icon: Lock,
    title: () => m['site.platform.factSealedTitle'](),
    line: () => m['site.platform.factSealedLine'](),
  },
]

export const SITE_PLATFORM_DOES: HomepageFact[] = [
  {
    id: 'send',
    icon: PaperPlaneTilt,
    title: () => m['site.platform.doesSendTitle'](),
    line: () => m['site.platform.doesSendLine'](),
  },
  {
    id: 'domains',
    icon: Globe,
    title: () => m['site.platform.doesDomainsTitle'](),
    line: () => m['site.platform.doesDomainsLine']({ platform: APP_NAME }),
  },
  {
    id: 'events',
    icon: Pulse,
    title: () => m['site.platform.doesEventsTitle'](),
    line: () => m['site.platform.doesEventsLine'](),
  },
  {
    id: 'receive',
    icon: DownloadSimple,
    title: () => m['site.platform.doesReceiveTitle'](),
    line: () => m['site.platform.doesReceiveLine']({ platform: APP_NAME }),
  },
]

export const SITE_PLATFORM_RULES: HomepageFact[] = [
  {
    id: 'expiry',
    icon: CalendarX,
    title: () => m['site.platform.ruleExpiryTitle'](),
    line: () => m['site.platform.ruleExpiryLine'](),
  },
  {
    id: 'allow',
    icon: ShieldSlash,
    title: () => m['site.platform.ruleAllowTitle'](),
    line: () => m['site.platform.ruleAllowLine'](),
  },
  {
    id: 'owner',
    icon: Buildings,
    title: () => m['site.platform.ruleOwnerTitle'](),
    line: () => m['site.platform.ruleOwnerLine'](),
  },
  {
    id: 'shared',
    icon: UsersThree,
    title: () => m['site.platform.ruleSharedTitle'](),
    line: () => m['site.platform.ruleSharedLine']({ name: SITE_SELF_HOST_ENV.PLATFORM_TENANCY }),
  },
]

export const SITE_PLATFORM_LINK_FACTS: HomepageFact[] = [
  {
    id: 'sealed',
    icon: Lock,
    title: () => m['site.platform.linkSealedTitle'](),
    line: () => m['site.platform.linkSealedLine'](),
  },
  {
    id: 'public',
    icon: Globe,
    title: () => m['site.platform.linkPublicTitle'](),
    line: () => m['site.platform.linkPublicLine'](),
  },
  {
    id: 'retry',
    icon: ClockCountdown,
    title: () => m['site.platform.linkRetryTitle'](),
    line: () => m['site.platform.linkRetryLine'](),
  },
  {
    id: 'off',
    icon: Prohibit,
    title: () => m['site.platform.linkOffTitle'](),
    line: () => m['site.platform.linkOffLine'](),
  },
]

export const sitePlatformQuestions = (): FaqEntry[] => [
  {
    q: m['site.platform.questionPay']({ platform: APP_NAME }),
    a: m['site.platform.answerPay'](),
  },
  {
    q: m['site.platform.questionOther'](),
    a: m['site.platform.answerOtherOpenEmail']({
      platform: APP_NAME,
      product: PRODUCT_NAME,
      openEmail: OPEN_EMAIL_NAME,
      cloudflare: DASHBOARD_SERVER_CLOUDFLARE_NAME,
    }),
  },
  { q: m['site.platform.questionEvents'](), a: m['site.platform.answerEvents']() },
  { q: m['site.platform.questionShared'](), a: m['site.platform.answerShared']() },
]
