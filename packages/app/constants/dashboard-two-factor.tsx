import { DASHBOARD_SETTINGS_ROLE_DETAILS } from '@/constants/dashboard-settings'
import type {
  DashboardSecurityMember,
  DashboardTwoFactorCodeCopy,
  DashboardTwoFactorCodeModes,
  DashboardTwoFactorSetupSteps,
} from '@/types/interfaces/dashboard-two-factor'
import type { DashboardTwoFactorCodeMode } from '@/types/types/dashboard-two-factor'
import {
  DASHBOARD_BACKUP_CODE_COUNT,
  DASHBOARD_TWO_FACTOR_FRESH_MINUTES,
} from '@repo/api/constants/dashboard-two-factor'
import { PRODUCT_NAME, PRODUCT_SLUG } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { EntityAvatar } from '@repo/ui/components/entity-avatar'
import { MetaChip } from '@repo/ui/components/meta-chip'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { DataColumn } from '@repo/ui/types/types/ui'

export const DASHBOARD_TWO_FACTOR_QUERY: string[] = ['dashboard', 'two-factor']

export const DASHBOARD_TWO_FACTOR_SETUP_STEPS: DashboardTwoFactorSetupSteps = {
  IDLE: 'idle',
  STARTING: 'starting',
  STALE: 'stale',
  SCAN: 'scan',
  CODES: 'codes',
}

export const DASHBOARD_TWO_FACTOR_CODE_MODES: DashboardTwoFactorCodeModes = {
  DISABLE: 'disable',
  CODES: 'codes',
  PROGRAMS_ON: 'programs-on',
  PROGRAMS_OFF: 'programs-off',
}

export const DASHBOARD_TWO_FACTOR_TITLE = (): string => m['dashboard.twoFactor.title']()

export const DASHBOARD_TWO_FACTOR_DESCRIPTION = (): string => m['dashboard.twoFactor.description']()

export const DASHBOARD_TWO_FACTOR_APP_LABEL = (): string => m['dashboard.twoFactor.appLabel']()

export const DASHBOARD_TWO_FACTOR_OFF_VALUE = (): string => m['dashboard.twoFactor.offValue']()

export const dashboardTwoFactorOnValue = (day: string): string =>
  m['dashboard.twoFactor.onValue']({ day })

export const DASHBOARD_TWO_FACTOR_ON = (): string => m['dashboard.twoFactor.on']()

export const DASHBOARD_TWO_FACTOR_OFF = (): string => m['dashboard.twoFactor.off']()

export const DASHBOARD_TWO_FACTOR_SET_UP = (): string => m['dashboard.twoFactor.setUp']()

export const DASHBOARD_TWO_FACTOR_TURN_OFF = (): string => m['dashboard.twoFactor.turnOff']()

export const DASHBOARD_TWO_FACTOR_UNREACHABLE = (): string => m['dashboard.twoFactor.unreachable']()

export const DASHBOARD_BACKUP_CODES_LABEL = (): string =>
  m['dashboard.twoFactor.backupCodesLabel']()

export const dashboardBackupCodesValue = (left: number): string =>
  m['dashboard.twoFactor.backupCodesValue']({ left, backupCodeCount: DASHBOARD_BACKUP_CODE_COUNT })

export const DASHBOARD_BACKUP_CODES_NEW = (): string => m['dashboard.twoFactor.backupCodesNew']()

export const DASHBOARD_PROGRAMS_LABEL = (): string => m['dashboard.twoFactor.programsLabel']()

export const DASHBOARD_PROGRAMS_ON_VALUE = (): string => m['dashboard.twoFactor.programsOnValue']()

export const DASHBOARD_PROGRAMS_OFF_VALUE = (): string =>
  m['dashboard.twoFactor.programsOffValue']()

export const DASHBOARD_PROGRAMS_HINT = (): string => m['dashboard.twoFactor.programsHint']()

export const DASHBOARD_TWO_FACTOR_NAMES: Intl.ListFormat = new Intl.ListFormat('en', {
  style: 'long',
  type: 'conjunction',
})

export const dashboardTwoFactorRequiredBy = (workspaces: string[]): string =>
  workspaces.length === 1
    ? m['dashboard.twoFactor.requiredBy']({
        twoFactorNames: DASHBOARD_TWO_FACTOR_NAMES.format(workspaces),
      })
    : m['dashboard.twoFactor.requiredBy2']({
        twoFactorNames: DASHBOARD_TWO_FACTOR_NAMES.format(workspaces),
      })

export const dashboardTwoFactorOffWarning = (workspaces: string[]): string =>
  workspaces.length === 1
    ? m['dashboard.twoFactor.offWarning']({
        twoFactorNames: DASHBOARD_TWO_FACTOR_NAMES.format(workspaces),
      })
    : m['dashboard.twoFactor.offWarning2']({
        twoFactorNames: DASHBOARD_TWO_FACTOR_NAMES.format(workspaces),
      })

export const DASHBOARD_TWO_FACTOR_SETUP_TITLE = (): string => m['dashboard.twoFactor.setupTitle']()

export const DASHBOARD_TWO_FACTOR_SETUP_DESCRIPTION = (): string =>
  m['dashboard.twoFactor.setupDescription']()

export const DASHBOARD_TWO_FACTOR_STARTING_DESCRIPTION = (): string =>
  m['dashboard.twoFactor.startingDescription']()

export const DASHBOARD_TWO_FACTOR_QR_LABEL = (): string => m['dashboard.twoFactor.qrLabel']()

export const DASHBOARD_TWO_FACTOR_KEY_LABEL = (): string => m['dashboard.twoFactor.keyLabel']()

export const DASHBOARD_TWO_FACTOR_KEY_NAME = (): string => m['dashboard.twoFactor.keyName']()

export const DASHBOARD_TWO_FACTOR_CODE_LABEL = (): string => m['dashboard.twoFactor.codeLabel']()

export const DASHBOARD_TWO_FACTOR_TURN_ON = (): string => m['dashboard.twoFactor.turnOn']()

export const DASHBOARD_TWO_FACTOR_STALE_TITLE = (): string => m['dashboard.twoFactor.staleTitle']()

export const DASHBOARD_TWO_FACTOR_STALE_DESCRIPTION = (): string =>
  m['dashboard.twoFactor.staleDescription']({
    twoFactorFreshMinutes: DASHBOARD_TWO_FACTOR_FRESH_MINUTES,
  })

export const DASHBOARD_TWO_FACTOR_SIGN_IN_AGAIN = (): string =>
  m['dashboard.twoFactor.signInAgain']()

export const DASHBOARD_TWO_FACTOR_CODES_TITLE = (): string => m['dashboard.twoFactor.codesTitle']()

export const DASHBOARD_TWO_FACTOR_CODES_DESCRIPTION = (): string =>
  m['dashboard.twoFactor.codesDescription']()

export const DASHBOARD_TWO_FACTOR_CODES_NOTICE = (): string =>
  m['dashboard.twoFactor.codesNotice']()

export const DASHBOARD_TWO_FACTOR_CODES_COPY = (): string => m['dashboard.twoFactor.codesCopy']()

export const DASHBOARD_TWO_FACTOR_CODES_COPIED = (): string =>
  m['dashboard.twoFactor.codesCopied']()

export const DASHBOARD_TWO_FACTOR_CODES_DOWNLOAD = (): string =>
  m['dashboard.twoFactor.codesDownload']()

export const DASHBOARD_TWO_FACTOR_CODES_LIST_LABEL = (): string =>
  m['dashboard.twoFactor.codesListLabel']()

export const DASHBOARD_TWO_FACTOR_CODES_FILE: string = `${PRODUCT_SLUG}-backup-codes.txt`

export const DASHBOARD_TWO_FACTOR_CODES_FILE_TYPE: string = 'text/plain;charset=utf-8'

export const dashboardBackupCodesText = (account: string, codes: string[]): string =>
  [
    m['dashboard.twoFactor.backupCodesText.0']({ product: PRODUCT_NAME, account }),
    m['dashboard.twoFactor.backupCodesText.1'](),
    '',
    ...codes,
    '',
  ].join('\n')

export const DASHBOARD_TWO_FACTOR_DONE = (): string => m['dashboard.twoFactor.done']()

export const DASHBOARD_TWO_FACTOR_ENABLED_TITLE = (): string =>
  m['dashboard.twoFactor.enabledTitle']()

export const DASHBOARD_TWO_FACTOR_ENABLED_DESCRIPTION = (): string =>
  m['dashboard.twoFactor.enabledDescription']()

export const DASHBOARD_TWO_FACTOR_DISABLED_TITLE = (): string =>
  m['dashboard.twoFactor.disabledTitle']()

export const DASHBOARD_TWO_FACTOR_DISABLED_DESCRIPTION = (): string =>
  m['dashboard.twoFactor.disabledDescription']()

export const DASHBOARD_TWO_FACTOR_FAILED = (): string => m['dashboard.twoFactor.failed']()

export const DASHBOARD_TWO_FACTOR_TOO_MANY = (): string => m['dashboard.twoFactor.tooMany']()

export const DASHBOARD_TWO_FACTOR_TOO_MANY_STATUS: string = '429'

export const DASHBOARD_TWO_FACTOR_STALE_REFUSAL: string = 'sign_in_stale'

export const DASHBOARD_TWO_FACTOR_ON_REFUSAL: string = 'two_factor_on'

export const DASHBOARD_TWO_FACTOR_GONE_REFUSAL: string = 'two_factor_setup_gone'

export const DASHBOARD_TWO_FACTOR_EXPIRED_REFUSAL: string = 'two_factor_expired'

export const DASHBOARD_TWO_FACTOR_PROBLEMS: Record<string, () => string> = {
  two_factor_code_wrong: () => m['dashboard.twoFactor.problems.twoFactorCodeWrong'](),
  too_many_attempts: DASHBOARD_TWO_FACTOR_TOO_MANY,
  two_factor_setup_gone: () => m['dashboard.twoFactor.problems.twoFactorSetupGone'](),
  two_factor_expired: () => m['dashboard.twoFactor.problems.twoFactorExpired'](),
  two_factor_on: () => m['dashboard.twoFactor.problems.twoFactorOn'](),
  two_factor_off: () => m['dashboard.twoFactor.problems.twoFactorOff'](),
  sign_in_stale: DASHBOARD_TWO_FACTOR_STALE_DESCRIPTION,
}

export const dashboardTwoFactorProblem = (refusal: string): string =>
  DASHBOARD_TWO_FACTOR_PROBLEMS[refusal]?.() ??
  (refusal === DASHBOARD_TWO_FACTOR_TOO_MANY_STATUS
    ? DASHBOARD_TWO_FACTOR_TOO_MANY()
    : DASHBOARD_TWO_FACTOR_FAILED())

export const DASHBOARD_TWO_FACTOR_CODE_COPY: Record<
  DashboardTwoFactorCodeMode,
  DashboardTwoFactorCodeCopy
> = {
  [DASHBOARD_TWO_FACTOR_CODE_MODES.DISABLE]: {
    title: () => m['dashboard.twoFactor.codeCopy.disable.title'](),
    description: () => m['dashboard.twoFactor.codeCopy.disable.description'](),
    action: () => m['dashboard.twoFactor.codeCopy.disable.action'](),
    failed: () => m['dashboard.twoFactor.codeCopy.disable.failed'](),
    doneTitle: () => m['dashboard.twoFactor.codeCopy.disable.doneTitle'](),
    doneDescription: () => m['dashboard.twoFactor.codeCopy.disable.doneDescription'](),
  },
  [DASHBOARD_TWO_FACTOR_CODE_MODES.CODES]: {
    title: () => m['dashboard.twoFactor.codeCopy.codes.title'](),
    description: () => m['dashboard.twoFactor.codeCopy.codes.description'](),
    action: () => m['dashboard.twoFactor.codeCopy.codes.action'](),
    failed: () => m['dashboard.twoFactor.codeCopy.codes.failed'](),
    doneTitle: () => m['dashboard.twoFactor.codeCopy.codes.doneTitle'](),
    doneDescription: () => m['dashboard.twoFactor.codeCopy.codes.doneDescription'](),
  },
  [DASHBOARD_TWO_FACTOR_CODE_MODES.PROGRAMS_ON]: {
    title: () => m['dashboard.twoFactor.codeCopy.programsOn.title'](),
    description: () => m['dashboard.twoFactor.codeCopy.programsOn.description'](),
    action: () => m['dashboard.twoFactor.codeCopy.programsOn.action'](),
    failed: () => m['dashboard.twoFactor.codeCopy.programsOn.failed'](),
    doneTitle: () => m['dashboard.twoFactor.codeCopy.programsOn.doneTitle'](),
    doneDescription: () => m['dashboard.twoFactor.codeCopy.programsOn.doneDescription'](),
  },
  [DASHBOARD_TWO_FACTOR_CODE_MODES.PROGRAMS_OFF]: {
    title: () => m['dashboard.twoFactor.codeCopy.programsOff.title'](),
    description: () => m['dashboard.twoFactor.codeCopy.programsOff.description'](),
    action: () => m['dashboard.twoFactor.codeCopy.programsOff.action'](),
    failed: () => m['dashboard.twoFactor.codeCopy.programsOff.failed'](),
    doneTitle: () => m['dashboard.twoFactor.codeCopy.programsOff.doneTitle'](),
    doneDescription: () => m['dashboard.twoFactor.codeCopy.programsOff.doneDescription'](),
  },
}

export const DASHBOARD_TWO_FACTOR_PROOF_LABEL = (): string => m['dashboard.twoFactor.proofLabel']()

export const DASHBOARD_TWO_FACTOR_PROOF_PLACEHOLDER = (): string =>
  m['dashboard.twoFactor.proofPlaceholder']()

export const DASHBOARD_TWO_FACTOR_PROOF_MISSING = (): string =>
  m['dashboard.twoFactor.proofMissing']()

export const dashboardTwoFactorGateTitle = (workspace: string): string =>
  m['dashboard.twoFactor.gateTitle']({ workspace })

export const DASHBOARD_TWO_FACTOR_GATE_WORKSPACE = (): string =>
  m['dashboard.twoFactor.gateWorkspace']()

export const DASHBOARD_TWO_FACTOR_GATE_DESCRIPTION = (): string =>
  m['dashboard.twoFactor.gateDescription']()

export const DASHBOARD_TWO_FACTOR_GATE_SAVED_DESCRIPTION = (): string =>
  m['dashboard.twoFactor.gateSavedDescription']()

export const DASHBOARD_TWO_FACTOR_GATE_START = (): string => m['dashboard.twoFactor.gateStart']()

export const DASHBOARD_TWO_FACTOR_GATE_OPEN = (): string => m['dashboard.twoFactor.gateOpen']()

export const DASHBOARD_TWO_FACTOR_GATE_OTHERS = (): string => m['dashboard.twoFactor.gateOthers']()

export const DASHBOARD_TWO_FACTOR_GATE_SIGN_OUT = (): string =>
  m['dashboard.twoFactor.gateSignOut']()

export const DASHBOARD_TWO_FACTOR_GATE_KEY: string = 'errors.dashboard.twoFactorRequired'

export const DASHBOARD_SECURITY_TAB_LABEL = (): string =>
  m['dashboard.twoFactor.securityTabLabel']()

export const DASHBOARD_SECURITY_RULE_LABEL = (): string =>
  m['dashboard.twoFactor.securityRuleLabel']()

export const DASHBOARD_SECURITY_RULE_HINT = (): string =>
  m['dashboard.twoFactor.securityRuleHint']()

export const DASHBOARD_SECURITY_OWNER_ONLY = (): string =>
  m['dashboard.twoFactor.securityOwnerOnly']()

export const DASHBOARD_SECURITY_OWNER_FIRST = (): string =>
  m['dashboard.twoFactor.securityOwnerFirst']()

export const DASHBOARD_SECURITY_PROFILE_LINK = (): string =>
  m['dashboard.twoFactor.securityProfileLink']()

export const DASHBOARD_SECURITY_MEMBERS_TITLE = (): string =>
  m['dashboard.twoFactor.securityMembersTitle']()

export const dashboardSecurityCount = (on: number, all: number): string =>
  all === 1
    ? m['dashboard.twoFactor.securityCount']({ on, all })
    : m['dashboard.twoFactor.securityCount2']({ on, all })

export const DASHBOARD_SECURITY_CONFIRM_TITLE = (): string =>
  m['dashboard.twoFactor.securityConfirmTitle']()

export const dashboardSecurityConfirmDescription = (missing: number): string =>
  missing === 0
    ? m['dashboard.twoFactor.securityConfirmDescription']()
    : missing === 1
      ? m['dashboard.twoFactor.securityConfirmDescription2']({ missing })
      : m['dashboard.twoFactor.securityConfirmDescription3']({ missing })

export const DASHBOARD_SECURITY_CONFIRM_ACTION = (): string =>
  m['dashboard.twoFactor.securityConfirmAction']()

export const DASHBOARD_SECURITY_RELAX_ACTION = (): string =>
  m['dashboard.twoFactor.securityRelaxAction']()

export const DASHBOARD_SECURITY_REQUIRED = (): string => m['dashboard.twoFactor.securityRequired']()

export const DASHBOARD_SECURITY_OPTIONAL = (): string => m['dashboard.twoFactor.securityOptional']()

export const DASHBOARD_SECURITY_ON_TITLE = (): string => m['dashboard.twoFactor.securityOnTitle']()

export const DASHBOARD_SECURITY_ON_DESCRIPTION = (): string =>
  m['dashboard.twoFactor.securityOnDescription']()

export const DASHBOARD_SECURITY_OFF_TITLE = (): string =>
  m['dashboard.twoFactor.securityOffTitle']()

export const DASHBOARD_SECURITY_OFF_DESCRIPTION = (): string =>
  m['dashboard.twoFactor.securityOffDescription']()

export const DASHBOARD_SECURITY_FAILED = (): string => m['dashboard.twoFactor.securityFailed']()

export const DASHBOARD_SECURITY_MEMBER_COLUMNS = (): DataColumn<DashboardSecurityMember>[] => [
  {
    id: 'member',
    header: m['dashboard.twoFactor.securityMemberColumns.member.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    width: 'w-[34%]',
    cell: (row) => (
      <span className="flex min-w-0 items-center gap-2.5">
        <EntityAvatar id={row.id} name={row.name} className="size-7" />
        <span className="min-w-0 truncate">{row.name}</span>
        {row.you ? <MetaChip>{m['dashboard.twoFactor.you']()}</MetaChip> : null}
      </span>
    ),
  },
  {
    id: 'email',
    header: m['dashboard.twoFactor.securityMemberColumns.email.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.email,
  },
  {
    id: 'role',
    header: m['dashboard.twoFactor.securityMemberColumns.role.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => (
      <Badge variant="neutral">{DASHBOARD_SETTINGS_ROLE_DETAILS[row.role].label()}</Badge>
    ),
  },
  {
    id: 'two-factor',
    header: m['dashboard.twoFactor.securityMemberColumns.twoFactor.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={row.twoFactor ? 'outlineGood' : 'outlineMuted'}>
        {row.twoFactor ? DASHBOARD_TWO_FACTOR_ON() : DASHBOARD_TWO_FACTOR_OFF()}
      </Badge>
    ),
  },
]
