import { SiteSecurityMark } from '@/components/site/pages/site-security-mark'
import { SiteSecurityScopeName } from '@/components/site/pages/site-security-scope-name'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { siteContactPath } from '@/constants/site-contact-path'
import { SITE_OPERATIONS_LIST_FORMAT } from '@/constants/site-operations'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteSecurityHolder, SiteSecurityRule, SiteSecurityViews } from '@/types/interfaces/site-security'
import type { SiteSecurityView } from '@/types/types/site-security'
import {
  ArrowBendUpRight,
  Crown,
  Eye,
  Globe,
  Key,
  LockKey,
  Password,
  PencilSimple,
  Robot,
  ShieldCheck,
  Signature,
  Sparkle,
  User,
  UsersThree,
} from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import {
  DASHBOARD_CODE_ATTEMPTS,
  DASHBOARD_CODE_LENGTH,
  DASHBOARD_CODE_SECONDS,
  DASHBOARD_CODE_WINDOW_MS,
  DASHBOARD_CODES_PER_NETWORK,
  DASHBOARD_CODES_PER_WINDOW,
  DASHBOARD_HASH,
} from '@repo/api/constants/dashboard'
import { DASHBOARD_SEAL_CIPHER, DASHBOARD_SEAL_KEY_BITS } from '@repo/api/constants/dashboard-platform'
import {
  DASHBOARD_BACKUP_CODE_COUNT,
  DASHBOARD_TWO_FACTOR_ATTEMPTS,
} from '@repo/api/constants/dashboard-two-factor'
import {
  DASHBOARD_ERROR_CODES,
  DASHBOARD_KEY_ACCESS,
  DASHBOARD_MEMBER_ROLES,
} from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_SUPPORT_TOPICS } from '@repo/api/constants/dashboard-support'
import { DASHBOARD_WEBHOOK_SIGN } from '@repo/api/constants/dashboard-webhooks'
import { fillPath } from '@repo/api/constants/paths'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import type { DashboardDocsError, DashboardDocsScope } from '@repo/api/types/interfaces/dashboard-docs'
import type {
  DashboardKeyAccessLevel,
  DashboardMemberRole,
} from '@repo/api/types/types/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import { getLocale } from '@repo/messages/paraglide/runtime'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import type { DataColumn, SegmentedTabItem } from '@repo/ui/types/types/ui'

const byRole =
  (role: DashboardMemberRole) =>
  (scope: DashboardDocsScope): boolean =>
    scope.roles.includes(role)

const byAccess =
  (access: DashboardKeyAccessLevel) =>
  (scope: DashboardDocsScope): boolean =>
    scope.access.includes(access)

const feature = (slug: string): string => fillPath(APP_PATHS.FEATURE, { feature: slug })

export const SITE_SECURITY_VIEWS: SiteSecurityViews = {
  CHANGES: 'changes',
  READS: 'reads',
}

export const SITE_SECURITY_READ_SUFFIX: string = ':read'

export const SITE_SECURITY_CODE: string = '402913'

export const SITE_SECURITY_CODE_SPEED: number = 4

export const SITE_SECURITY_WORKSPACE: string = 'Acme Mail'

export const SITE_SECURITY_NAME_SPEED: number = 7

export const SITE_SECURITY_SECONDS_PER_MINUTE: number = 60

export const SITE_SECURITY_MS_PER_MINUTE: number = 60_000

export const SITE_SECURITY_CODE_MINUTES: number =
  DASHBOARD_CODE_SECONDS / SITE_SECURITY_SECONDS_PER_MINUTE

export const SITE_SECURITY_CAP_MINUTES: number =
  DASHBOARD_CODE_WINDOW_MS / SITE_SECURITY_MS_PER_MINUTE

export const SITE_SECURITY_FRESH_MINUTES: number =
  DOCS_FACTS.sdk.toleranceSeconds / SITE_SECURITY_SECONDS_PER_MINUTE

export const SITE_SECURITY_SIGNATURE: string = `${DASHBOARD_WEBHOOK_SIGN.name}-${DASHBOARD_HASH}`

export const SITE_SECURITY_REPORT_PATH: string = siteContactPath(
  DASHBOARD_SUPPORT_TOPICS.SECURITY,
)

export const SITE_SECURITY_WEBHOOKS_PATH: string = feature('webhooks')

export const SITE_SECURITY_BAR_CLASS: string =
  'flex min-h-10 items-center gap-3 border-t px-4 py-1.5 font-mono text-xs'

export const SITE_SECURITY_TABS_CLASS: string =
  'bg-card rounded-surface shadow-raised overflow-hidden border'

export const SITE_SECURITY_HOLDERS: SiteSecurityHolder[] = [
  {
    id: DASHBOARD_MEMBER_ROLES.OWNER,
    label: () => m['site.security.roleOwner'](),
    holds: byRole(DASHBOARD_MEMBER_ROLES.OWNER),
  },
  {
    id: DASHBOARD_MEMBER_ROLES.ADMIN,
    label: () => m['site.security.roleAdmin'](),
    holds: byRole(DASHBOARD_MEMBER_ROLES.ADMIN),
  },
  {
    id: DASHBOARD_MEMBER_ROLES.MEMBER,
    label: () => m['site.security.roleMember'](),
    holds: byRole(DASHBOARD_MEMBER_ROLES.MEMBER),
  },
  {
    id: DASHBOARD_MEMBER_ROLES.VIEWER,
    label: () => m['site.security.roleViewer'](),
    holds: byRole(DASHBOARD_MEMBER_ROLES.VIEWER),
  },
  {
    id: `key-${DASHBOARD_KEY_ACCESS.FULL}`,
    label: () => m['site.security.keyFull'](),
    holds: byAccess(DASHBOARD_KEY_ACCESS.FULL),
  },
  {
    id: `key-${DASHBOARD_KEY_ACCESS.SENDING}`,
    label: () => m['site.security.keySending'](),
    holds: byAccess(DASHBOARD_KEY_ACCESS.SENDING),
  },
]

export const siteSecurityScopes = (view: SiteSecurityView): DashboardDocsScope[] =>
  DOCS_INDEX.scopes.filter(
    (scope) =>
      scope.id.endsWith(SITE_SECURITY_READ_SUFFIX) === (view === SITE_SECURITY_VIEWS.READS),
  )

const holdsAll = (holder: SiteSecurityHolder): boolean => DOCS_INDEX.scopes.every(holder.holds)

export const siteSecurityAll = (): string =>
  new Intl.ListFormat(getLocale(), SITE_OPERATIONS_LIST_FORMAT).format(
    SITE_SECURITY_HOLDERS.filter(holdsAll).map((holder) => holder.label()),
  )

export const siteSecurityHeld = (role: DashboardMemberRole): number =>
  DOCS_INDEX.scopes.filter(byRole(role)).length

export const siteSecurityRefusal = (): DashboardDocsError | undefined =>
  DOCS_INDEX.kinds.find((kind) => kind.code === DASHBOARD_ERROR_CODES.FORBIDDEN)

export const siteSecurityColumns = (): DataColumn<DashboardDocsScope>[] => [
  {
    id: 'scope',
    header: m['site.security.headScope'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    width: 'w-auto',
    cell: (scope) => <SiteSecurityScopeName scope={scope} />,
  },
  ...SITE_SECURITY_HOLDERS.map(
    (holder): DataColumn<DashboardDocsScope> => ({
      id: holder.id,
      header: holder.label(),
      kind: DATA_CELL_KINDS.BADGE,
      width: 'w-[92px]',
      hideBelow: holdsAll(holder) ? DATA_HIDE_BELOWS.XL2 : undefined,
      cell: (scope) => <SiteSecurityMark held={holder.holds(scope)} />,
    }),
  ),
]

export const SITE_SECURITY_VIEW_ITEMS = (): SegmentedTabItem<SiteSecurityView>[] => [
  {
    value: SITE_SECURITY_VIEWS.CHANGES,
    label: m['site.security.viewChanges'](),
    icon: PencilSimple,
  },
  { value: SITE_SECURITY_VIEWS.READS, label: m['site.security.viewReads'](), icon: Eye },
]

export const SITE_SECURITY_CODE_FACTS = (): PropertyListItem[] => [
  {
    id: 'works',
    label: m['site.security.signInWorks'](),
    value: m['site.security.signInMinutes']({ count: SITE_SECURITY_CODE_MINUTES }),
  },
  {
    id: 'guesses',
    label: m['site.security.signInGuesses'](),
    value: String(DASHBOARD_CODE_ATTEMPTS),
  },
  { id: 'kept', label: m['site.security.signInKept'](), value: m['site.security.signInHash']() },
  {
    id: 'password',
    label: m['site.security.signInPassword'](),
    value: m['site.security.signInNone'](),
  },
  {
    id: 'second',
    label: m['site.security.signInSecond'](),
    value: m['site.security.signInSecondValue'](),
  },
]

export const SITE_SECURITY_FACTS: HomepageFact[] = [
  {
    id: 'password',
    icon: Password,
    title: () => m['site.security.factPasswordTitle'](),
    line: () => m['site.security.factPasswordLine'](),
  },
  {
    id: 'keys',
    icon: Key,
    title: () => m['site.security.factKeysTitle'](),
    line: () => m['site.security.factKeysLine'](),
  },
  {
    id: 'signed',
    icon: Signature,
    title: () => m['site.security.factSignedTitle'](),
    line: () => m['site.security.factSignedLine'](),
  },
  {
    id: 'roles',
    icon: UsersThree,
    title: () =>
      m['site.security.factRolesTitle']({
        roles: Object.keys(DASHBOARD_MEMBER_ROLES).length,
        scopes: DOCS_FACTS.counts.scopes,
      }),
    line: () => m['site.security.factRolesLine'](),
  },
]

export const SITE_SECURITY_ROLES: HomepageFact[] = [
  {
    id: DASHBOARD_MEMBER_ROLES.OWNER,
    icon: Crown,
    title: () => m['site.security.roleOwner'](),
    line: () =>
      m['site.security.ownerLine']({
        count: siteSecurityHeld(DASHBOARD_MEMBER_ROLES.OWNER),
        total: DOCS_FACTS.counts.scopes,
      }),
  },
  {
    id: DASHBOARD_MEMBER_ROLES.ADMIN,
    icon: ShieldCheck,
    title: () => m['site.security.roleAdmin'](),
    line: () =>
      m['site.security.adminLine']({
        count: siteSecurityHeld(DASHBOARD_MEMBER_ROLES.ADMIN),
        total: DOCS_FACTS.counts.scopes,
      }),
  },
  {
    id: DASHBOARD_MEMBER_ROLES.MEMBER,
    icon: User,
    title: () => m['site.security.roleMember'](),
    line: () =>
      m['site.security.memberLine']({
        count: siteSecurityHeld(DASHBOARD_MEMBER_ROLES.MEMBER),
        total: DOCS_FACTS.counts.scopes,
      }),
  },
  {
    id: DASHBOARD_MEMBER_ROLES.VIEWER,
    icon: Eye,
    title: () => m['site.security.roleViewer'](),
    line: () =>
      m['site.security.viewerLine']({
        count: siteSecurityHeld(DASHBOARD_MEMBER_ROLES.VIEWER),
        total: DOCS_FACTS.counts.scopes,
      }),
  },
]

export const SITE_SECURITY_SECRETS: HomepageFact[] = [
  {
    id: 'keys',
    icon: Key,
    title: () => m['site.security.keyHashTitle']({ hash: DASHBOARD_HASH }),
    line: () => m['site.security.keyHashLine'](),
  },
  {
    id: 'codes',
    icon: Password,
    title: () => m['site.security.codeHashTitle'](),
    line: () =>
      m['site.security.codeHashLine']({
        minutes: SITE_SECURITY_CODE_MINUTES,
        guesses: DASHBOARD_CODE_ATTEMPTS,
      }),
  },
  {
    id: 'sealed',
    icon: LockKey,
    title: () => m['site.security.sealedTitle']({ cipher: DASHBOARD_SEAL_CIPHER }),
    line: () =>
      m['site.security.sealedLine']({ platform: APP_NAME, bits: DASHBOARD_SEAL_KEY_BITS }),
  },
  {
    id: 'signing',
    icon: Signature,
    title: () => m['site.security.signingTitle'](),
    line: () => m['site.security.signingLine'](),
  },
]

export const SITE_SECURITY_HOOK_FACTS: HomepageFact[] = [
  {
    id: 'signed',
    icon: Signature,
    title: () => m['site.security.hooksSignedTitle']({ algorithm: SITE_SECURITY_SIGNATURE }),
    line: () => m['site.security.hooksSignedLine']({ header: DOCS_FACTS.sdk.signatureHeader }),
  },
  {
    id: 'public',
    icon: Globe,
    title: () => m['site.security.hooksPublicTitle'](),
    line: () => m['site.security.hooksPublicLine'](),
  },
  {
    id: 'redirect',
    icon: ArrowBendUpRight,
    title: () => m['site.security.hooksRedirectTitle'](),
    line: () => m['site.security.hooksRedirectLine'](),
  },
]

export const SITE_SECURITY_PEOPLE_FACTS: HomepageFact[] = [
  {
    id: 'owner',
    icon: Crown,
    title: () => m['site.security.peopleOwnerTitle'](),
    line: () => m['site.security.peopleOwnerLine'](),
  },
  {
    id: 'key',
    icon: Key,
    title: () => m['site.security.peopleKeyTitle'](),
    line: () => m['site.security.peopleKeyLine'](),
  },
  {
    id: 'tool',
    icon: Robot,
    title: () => m['site.security.peopleToolTitle'](),
    line: () => m['site.security.peopleToolLine'](),
  },
  {
    id: 'ask',
    icon: Sparkle,
    title: () => m['site.security.peopleAskTitle'](),
    line: () => m['site.security.peopleAskLine'](),
  },
]

export const SITE_SECURITY_RULES: SiteSecurityRule[] = [
  {
    id: 'keys',
    rule: () => m['site.security.ruleKeys']({ hash: DASHBOARD_HASH }),
    file: 'apps/api/src/lib/dashboard/api-keys.ts',
    more: () => m['homepage.pages.apiKeysTitle'](),
    to: feature('api-keys'),
  },
  {
    id: 'codes',
    rule: () =>
      m['site.security.ruleCodes']({
        digits: DASHBOARD_CODE_LENGTH,
        minutes: SITE_SECURITY_CODE_MINUTES,
        guesses: DASHBOARD_CODE_ATTEMPTS,
      }),
    file: 'apps/api/src/lib/dashboard/auth.ts',
  },
  {
    id: 'caps',
    rule: () =>
      m['site.security.ruleCaps']({
        address: DASHBOARD_CODES_PER_WINDOW,
        network: DASHBOARD_CODES_PER_NETWORK,
        minutes: SITE_SECURITY_CAP_MINUTES,
      }),
    file: 'apps/api/src/lib/dashboard/auth-throttle.ts',
  },
  {
    id: 'verified',
    rule: () => m['site.security.ruleVerified'](),
    file: 'apps/api/src/lib/dashboard/auth.ts',
  },
  {
    id: 'origin',
    rule: () => m['site.security.ruleOrigin'](),
    file: 'apps/api/src/routes/dashboard-group.ts',
  },
  {
    id: 'seal',
    rule: () => m['site.security.ruleSeal']({ platform: APP_NAME, cipher: DASHBOARD_SEAL_CIPHER }),
    file: 'apps/api/src/lib/dashboard/seal.ts',
  },
  {
    id: 'hooks',
    rule: () => m['site.security.ruleHooks'](),
    file: 'apps/api/src/lib/dashboard/public-address.ts',
    more: () => m['homepage.pages.webhooksTitle'](),
    to: SITE_SECURITY_WEBHOOKS_PATH,
  },
  {
    id: 'signed',
    rule: () => m['site.security.ruleSigned'](),
    file: 'apps/api/src/lib/dashboard/webhook-delivery.ts',
    more: () => m['homepage.pages.webhooksTitle'](),
    to: SITE_SECURITY_WEBHOOKS_PATH,
  },
  {
    id: 'sender',
    rule: () => m['site.security.ruleSender'](),
    file: 'apps/api/src/lib/dashboard/sender-check.ts',
    more: () => m['homepage.pages.inboxesTitle'](),
    to: feature('inboxes'),
  },
  {
    id: 'agent',
    rule: () => m['site.security.ruleAgent'](),
    file: 'apps/api/src/lib/dashboard/inbox-agent.ts',
    more: () => m['homepage.pages.inboxesTitle'](),
    to: feature('inboxes'),
  },
  {
    id: 'close',
    rule: () => m['site.security.ruleClose'](),
    file: 'apps/api/src/lib/dashboard/workspace-close.ts',
  },
  {
    id: 'two-factor',
    rule: () => m['site.security.ruleTwoFactor'](),
    file: 'apps/api/src/lib/dashboard/identity.ts',
  },
  {
    id: 'logs',
    rule: () => m['site.security.ruleLogs'](),
    file: 'apps/api/src/routes/dashboard-group.ts',
    more: () => m['homepage.pages.logsTitle'](),
    to: feature('logs'),
  },
]

export const SITE_SECURITY_RULE_HEAD = (): string[] => [
  m['site.security.headRule'](),
  m['site.security.headFile'](),
  m['site.security.headMore'](),
]

export const siteSecurityRuleRows = (): string[][] =>
  SITE_SECURITY_RULES.map((rule) => [rule.rule(), rule.file, rule.more?.() ?? ''])

export const SITE_SECURITY_QUESTIONS = (): FaqEntry[] => [
  { q: m['site.security.certifiedQ'](), a: m['site.security.certifiedA']() },
  {
    q: m['site.security.storedQ'](),
    a: m['site.security.storedA']({ product: PRODUCT_NAME, platform: APP_NAME }),
  },
  {
    q: m['site.security.passwordQ'](),
    a: m['site.security.passwordA']({ guesses: DASHBOARD_CODE_ATTEMPTS }),
  },
  {
    q: m['site.security.twoFactorQ'](),
    a: m['site.security.twoFactorA']({
      codes: DASHBOARD_BACKUP_CODE_COUNT,
      attempts: DASHBOARD_TWO_FACTOR_ATTEMPTS,
    }),
  },
  { q: m['site.security.leakedQ'](), a: m['site.security.leakedA']() },
  { q: m['site.security.leftQ'](), a: m['site.security.leftA']() },
  { q: m['site.security.reportQ'](), a: m['site.security.reportA']() },
]
