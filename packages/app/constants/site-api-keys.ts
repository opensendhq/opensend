import { DASHBOARD_ALL_DOMAINS, DASHBOARD_KEY_COLUMNS } from '@/constants/dashboard'
import { DASHBOARD_ACCESS_LABELS, DASHBOARD_NEVER } from '@/constants/dashboard-live'
import { DOCS_KEY_ENV } from '@/constants/docs'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import { SITE_OPERATIONS_LIST_FORMAT } from '@/constants/site-operations'
import { docsScopesOf } from '@/lib/docs-scopes'
import type { DashboardKey } from '@/types/interfaces/dashboard'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteStep } from '@/types/interfaces/site'
import type { SiteApiKeysSteps } from '@/types/interfaces/site-api-keys'
import {
  At,
  Eye,
  Key,
  PaperPlaneTilt,
  PlusCircle,
  Prohibit,
  Robot,
  Trash,
  UsersThree,
  Wrench,
  XCircle,
} from '@phosphor-icons/react'
import { DASHBOARD_HASH, DASHBOARD_PREVIEW_TAIL } from '@repo/api/constants/dashboard'
import {
  DASHBOARD_ERROR_CODES,
  DASHBOARD_KEY_ACCESS,
  DASHBOARD_SCOPES,
} from '@repo/api/constants/dashboard-sets'
import { PRODUCT_KEY_PREFIX } from '@repo/api/constants/product-config'
import type {
  DashboardDocsMethodSummary,
  DashboardDocsScope,
} from '@repo/api/types/interfaces/dashboard-docs'
import type { DashboardKeyAccessLevel } from '@repo/api/types/types/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import { getLocale } from '@repo/messages/paraglide/runtime'
import { DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import type { DataColumn, SegmentedTabItem } from '@repo/ui/types/types/ui'

const tools = (): DashboardDocsMethodSummary[] =>
  DOCS_RESOURCES
    .flatMap((resource) => resource.methods)
    .filter((method) => Boolean(method.tool))

const keyMakers = (): string =>
  new Intl.ListFormat(getLocale(), SITE_OPERATIONS_LIST_FORMAT).format(
    DOCS_INDEX.scopes.find((scope) => scope.id === DASHBOARD_SCOPES.API_KEYS_WRITE)?.roles ?? [],
  )

export const SITE_API_KEYS_STEP_IDS: SiteApiKeysSteps = {
  CREATE: 'create',
  SEND: 'send',
  WATCH: 'watch',
  REVOKE: 'revoke',
}

export const SITE_API_KEYS_TOKEN: string = `${PRODUCT_KEY_PREFIX}08d12dfda708a7ae4540215fe3779b10`

export const SITE_API_KEYS_PREVIEW: string = `${PRODUCT_KEY_PREFIX}...${SITE_API_KEYS_TOKEN.slice(-DASHBOARD_PREVIEW_TAIL)}`

export const SITE_API_KEYS_DOMAIN: string = 'news.example.com'

export const SITE_API_KEYS_KEY_ID: string = 'key_05'

export const SITE_API_KEYS_TYPE_SPEED: number = 44

export const SITE_API_KEYS_HEADER: string = `Authorization: Bearer ${PRODUCT_KEY_PREFIX}...`

export const SITE_API_KEYS_TOOLS_CALL: string = 'tools/list'

export const SITE_API_KEYS_SHOWN_COLUMNS: ReadonlySet<string> = new Set([
  'name',
  'token',
  'permission',
  'lastUsed',
])

export const SITE_API_KEYS_COLUMN_HIDES: Record<string, DataColumn<DashboardKey>['hideBelow']> = {
  token: DATA_HIDE_BELOWS.MD,
  permission: DATA_HIDE_BELOWS.MD,
}

export const SITE_API_KEYS_LIST_COLUMNS = (): DataColumn<DashboardKey>[] =>
  DASHBOARD_KEY_COLUMNS()
    .filter((column) => SITE_API_KEYS_SHOWN_COLUMNS.has(column.id))
    .map((column) => ({ ...column, hideBelow: SITE_API_KEYS_COLUMN_HIDES[column.id] }))

export const siteApiKeysScopes = (access: DashboardKeyAccessLevel): DashboardDocsScope[] =>
  DOCS_INDEX.scopes.filter((scope) => scope.access.includes(access))

export const siteApiKeysScopeRows = (access: DashboardKeyAccessLevel): string[][] =>
  siteApiKeysScopes(access).map((scope) => [scope.id, scope.description, scope.roles.join(', ')])

export const siteApiKeysTools = (access: DashboardKeyAccessLevel): string[] => {
  const held = new Set(siteApiKeysScopes(access).map((scope) => scope.id))
  return tools()
    .filter((method) => docsScopesOf(method).every((scope) => held.has(scope)))
    .map((method) => method.tool ?? '')
}

export const siteApiKeysToolTotal = (): number => tools().length

export const SITE_API_KEYS_SCOPE_HEAD = (): string[] => [
  m['docs.tables.scope'](),
  m['docs.tables.opens'](),
  m['docs.tables.roles'](),
]

export const SITE_API_KEYS_ACCESS_TABS = (): SegmentedTabItem<DashboardKeyAccessLevel>[] => [
  {
    value: DASHBOARD_KEY_ACCESS.SENDING,
    label: m['site.apiKeys.sendingName'](),
    icon: PaperPlaneTilt,
  },
  { value: DASHBOARD_KEY_ACCESS.FULL, label: m['site.apiKeys.fullName'](), icon: Key },
]

export const SITE_API_KEYS_KEPT = (): PropertyListItem[] => [
  {
    id: 'preview',
    label: m['site.apiKeys.keptPreview'](),
    value: SITE_API_KEYS_PREVIEW,
    mono: true,
  },
  {
    id: 'stored',
    label: m['site.apiKeys.keptStored'](),
    value: m['site.apiKeys.keptHash']({ hash: DASHBOARD_HASH }),
  },
  {
    id: 'access',
    label: m['site.apiKeys.keptAccess'](),
    value: m['site.apiKeys.sendingName'](),
  },
  {
    id: 'domain',
    label: m['site.apiKeys.keptDomain'](),
    value: SITE_API_KEYS_DOMAIN,
    mono: true,
  },
]

export const SITE_API_KEYS_ROWS = (): DashboardKey[] => [
  {
    id: 'key_01',
    name: 'Production server',
    token: `${PRODUCT_KEY_PREFIX}...45a1`,
    permission: DASHBOARD_ACCESS_LABELS[DASHBOARD_KEY_ACCESS.FULL]?.(),
    domain: DASHBOARD_ALL_DOMAINS(),
    lastUsed: m['homepage.console.sentMinutes']({ count: 2 }),
    created: '13 Nov 2026',
  },
  {
    id: SITE_API_KEYS_KEY_ID,
    name: 'Marketing site',
    token: SITE_API_KEYS_PREVIEW,
    permission: DASHBOARD_ACCESS_LABELS[DASHBOARD_KEY_ACCESS.SENDING]?.(),
    domain: SITE_API_KEYS_DOMAIN,
    lastUsed: m['homepage.console.sentHour'](),
    created: '20 Nov 2026',
  },
  {
    id: 'key_06',
    name: 'Support agent',
    token: `${PRODUCT_KEY_PREFIX}...7c2e`,
    permission: DASHBOARD_ACCESS_LABELS[DASHBOARD_KEY_ACCESS.SENDING]?.(),
    domain: DASHBOARD_ALL_DOMAINS(),
    lastUsed: m['homepage.console.sentYesterday'](),
    created: '24 Nov 2026',
  },
  {
    id: 'key_07',
    name: 'Staging',
    token: `${PRODUCT_KEY_PREFIX}...d410`,
    permission: DASHBOARD_ACCESS_LABELS[DASHBOARD_KEY_ACCESS.FULL]?.(),
    domain: DASHBOARD_ALL_DOMAINS(),
    lastUsed: DASHBOARD_NEVER(),
    created: '27 Nov 2026',
  },
]

export const SITE_API_KEYS_ACCESS_FACTS: HomepageFact[] = [
  {
    id: 'full',
    icon: Key,
    title: () => m['site.apiKeys.fullTitle'](),
    line: () => m['site.apiKeys.fullLine'](),
  },
  {
    id: 'sending',
    icon: PaperPlaneTilt,
    title: () => m['site.apiKeys.sendingTitle'](),
    line: () => m['site.apiKeys.sendingLine'](),
  },
  {
    id: 'domain',
    icon: At,
    title: () => m['site.apiKeys.domainTitle'](),
    line: () => m['site.apiKeys.domainLine'](),
  },
  {
    id: 'roles',
    icon: UsersThree,
    title: () => m['site.apiKeys.rolesTitle'](),
    line: () => m['site.apiKeys.rolesLine']({ roles: keyMakers() }),
  },
]

export const SITE_API_KEYS_STEPS: SiteStep[] = [
  {
    id: SITE_API_KEYS_STEP_IDS.CREATE,
    icon: PlusCircle,
    title: () => m['site.apiKeys.stepCreateTitle'](),
    line: () => m['site.apiKeys.stepCreateLine'](),
  },
  {
    id: SITE_API_KEYS_STEP_IDS.SEND,
    icon: PaperPlaneTilt,
    title: () => m['site.apiKeys.stepSendTitle'](),
    line: () => m['site.apiKeys.stepSendLine']({ env: DOCS_KEY_ENV }),
  },
  {
    id: SITE_API_KEYS_STEP_IDS.WATCH,
    icon: Eye,
    title: () => m['site.apiKeys.stepWatchTitle'](),
    line: () => m['site.apiKeys.stepWatchLine'](),
  },
  {
    id: SITE_API_KEYS_STEP_IDS.REVOKE,
    icon: Trash,
    title: () => m['site.apiKeys.stepRevokeTitle'](),
    line: () => m['site.apiKeys.stepRevokeLine'](),
  },
]

export const SITE_API_KEYS_AGENT_FACTS: HomepageFact[] = [
  {
    id: 'tools',
    icon: Wrench,
    title: () =>
      m['site.apiKeys.shownToolsTitle']({
        count: siteApiKeysTools(DASHBOARD_KEY_ACCESS.SENDING).length,
      }),
    line: () => m['site.apiKeys.shownToolsLine']({ total: siteApiKeysToolTotal() }),
  },
  {
    id: 'forbidden',
    icon: Prohibit,
    title: () => m['site.apiKeys.forbiddenTitle'](),
    line: () => m['site.apiKeys.forbiddenLine']({ code: DASHBOARD_ERROR_CODES.FORBIDDEN }),
  },
  {
    id: 'cut',
    icon: XCircle,
    title: () => m['site.apiKeys.cutTitle'](),
    line: () => m['site.apiKeys.cutLine'](),
  },
  {
    id: 'each',
    icon: Robot,
    title: () => m['site.apiKeys.eachTitle'](),
    line: () => m['site.apiKeys.eachLine'](),
  },
]

export const SITE_API_KEYS_QUESTIONS = (): FaqEntry[] => [
  { q: m['site.apiKeys.againQ'](), a: m['site.apiKeys.againA']() },
  { q: m['site.apiKeys.whichQ'](), a: m['site.apiKeys.whichA']() },
  { q: m['site.apiKeys.domainQ'](), a: m['site.apiKeys.domainA']() },
  { q: m['site.apiKeys.revokeQ'](), a: m['site.apiKeys.revokeA']() },
  { q: m['site.apiKeys.whereQ'](), a: m['site.apiKeys.whereA']() },
  { q: m['site.apiKeys.didQ'](), a: m['site.apiKeys.didA']() },
]
