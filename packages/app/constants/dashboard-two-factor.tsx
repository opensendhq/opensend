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

export const DASHBOARD_TWO_FACTOR_TITLE: string = 'Two-factor authentication'

export const DASHBOARD_TWO_FACTOR_DESCRIPTION: string = 'A second step when you sign in.'

export const DASHBOARD_TWO_FACTOR_APP_LABEL: string = 'Authenticator app'

export const DASHBOARD_TWO_FACTOR_OFF_VALUE: string =
  'Signing in can ask for a code from an app on your phone as well.'

export const dashboardTwoFactorOnValue = (day: string): string =>
  `On since ${day}. Signing in asks for a code from your app.`

export const DASHBOARD_TWO_FACTOR_ON: string = 'On'

export const DASHBOARD_TWO_FACTOR_OFF: string = 'Off'

export const DASHBOARD_TWO_FACTOR_SET_UP: string = 'Set up'

export const DASHBOARD_TWO_FACTOR_TURN_OFF: string = 'Turn off'

export const DASHBOARD_TWO_FACTOR_UNREACHABLE: string =
  'Could not read whether two-factor authentication is on. Try again in a moment.'

export const DASHBOARD_BACKUP_CODES_LABEL: string = 'Backup codes'

export const dashboardBackupCodesValue = (left: number): string =>
  `${left} of ${DASHBOARD_BACKUP_CODE_COUNT} left. Each one signs you in once.`

export const DASHBOARD_BACKUP_CODES_NEW: string = 'New codes'

export const DASHBOARD_PROGRAMS_LABEL: string = 'Command line and MCP'

export const DASHBOARD_PROGRAMS_ON_VALUE: string =
  'A program asks for your code each time it signs in, and acts for one hour.'

export const DASHBOARD_PROGRAMS_OFF_VALUE: string =
  'A program that signs in keeps its key until you revoke it.'

export const DASHBOARD_PROGRAMS_HINT: string =
  'MCP clients sign in again by themselves. The command line asks you to run login again.'

export const DASHBOARD_TWO_FACTOR_NAMES: Intl.ListFormat = new Intl.ListFormat('en', {
  style: 'long',
  type: 'conjunction',
})

export const dashboardTwoFactorRequiredBy = (workspaces: string[]): string =>
  `Required by ${DASHBOARD_TWO_FACTOR_NAMES.format(workspaces)}. Without it you cannot open ${workspaces.length === 1 ? 'that workspace' : 'those workspaces'}.`

export const dashboardTwoFactorOffWarning = (workspaces: string[]): string =>
  `${DASHBOARD_TWO_FACTOR_NAMES.format(workspaces)} ${workspaces.length === 1 ? 'requires' : 'require'} two-factor authentication. Turn it off and you cannot open ${workspaces.length === 1 ? 'it' : 'them'} until you set it up again.`

export const DASHBOARD_TWO_FACTOR_SETUP_TITLE: string = 'Set up two-factor authentication'

export const DASHBOARD_TWO_FACTOR_SETUP_DESCRIPTION: string =
  'Scan the code with an authenticator app, then enter the 6 digits it shows.'

export const DASHBOARD_TWO_FACTOR_STARTING_DESCRIPTION: string = 'Making a key for your app.'

export const DASHBOARD_TWO_FACTOR_QR_LABEL: string = 'QR code to scan with your authenticator app'

export const DASHBOARD_TWO_FACTOR_KEY_LABEL: string = 'Or enter this key by hand'

export const DASHBOARD_TWO_FACTOR_KEY_NAME: string = 'the setup key'

export const DASHBOARD_TWO_FACTOR_CODE_LABEL: string = 'Code from your app'

export const DASHBOARD_TWO_FACTOR_TURN_ON: string = 'Turn on'

export const DASHBOARD_TWO_FACTOR_STALE_TITLE: string = 'Sign in again first'

export const DASHBOARD_TWO_FACTOR_STALE_DESCRIPTION: string = `Two-factor authentication can only be set up within ${DASHBOARD_TWO_FACTOR_FRESH_MINUTES} minutes of signing in, so that nobody who finds an open session can lock you out.`

export const DASHBOARD_TWO_FACTOR_SIGN_IN_AGAIN: string = 'Sign in again'

export const DASHBOARD_TWO_FACTOR_CODES_TITLE: string = 'Save your backup codes'

export const DASHBOARD_TWO_FACTOR_CODES_DESCRIPTION: string =
  'Each code signs you in once when you cannot reach your app. They are shown only now.'

export const DASHBOARD_TWO_FACTOR_CODES_NOTICE: string =
  'Keep them somewhere other than your phone. Without your app and without a code you cannot sign in.'

export const DASHBOARD_TWO_FACTOR_CODES_COPY: string = 'Copy the backup codes'

export const DASHBOARD_TWO_FACTOR_CODES_COPIED: string = 'Backup codes copied'

export const DASHBOARD_TWO_FACTOR_CODES_DOWNLOAD: string = 'Download'

export const DASHBOARD_TWO_FACTOR_CODES_LIST_LABEL: string = 'Backup codes'

export const DASHBOARD_TWO_FACTOR_CODES_FILE: string = `${PRODUCT_SLUG}-backup-codes.txt`

export const DASHBOARD_TWO_FACTOR_CODES_FILE_TYPE: string = 'text/plain;charset=utf-8'

export const dashboardBackupCodesText = (account: string, codes: string[]): string =>
  [
    `${PRODUCT_NAME} backup codes for ${account}`,
    'Each code signs you in once, in place of a code from your authenticator app.',
    '',
    ...codes,
    '',
  ].join('\n')

export const DASHBOARD_TWO_FACTOR_DONE: string = 'Done'

export const DASHBOARD_TWO_FACTOR_ENABLED_TITLE: string = 'Two-factor authentication is on'

export const DASHBOARD_TWO_FACTOR_ENABLED_DESCRIPTION: string =
  'From now on, signing in asks for a code from your app.'

export const DASHBOARD_TWO_FACTOR_DISABLED_TITLE: string = 'Two-factor authentication is off'

export const DASHBOARD_TWO_FACTOR_DISABLED_DESCRIPTION: string =
  'Signing in no longer asks for a code. Your other sessions were signed out.'

export const DASHBOARD_TWO_FACTOR_FAILED: string = 'That did not work. Try again in a moment.'

export const DASHBOARD_TWO_FACTOR_TOO_MANY: string =
  'Too many wrong codes. Wait a few minutes, then try again.'

export const DASHBOARD_TWO_FACTOR_TOO_MANY_STATUS: string = '429'

export const DASHBOARD_TWO_FACTOR_STALE_REFUSAL: string = 'sign_in_stale'

export const DASHBOARD_TWO_FACTOR_ON_REFUSAL: string = 'two_factor_on'

export const DASHBOARD_TWO_FACTOR_GONE_REFUSAL: string = 'two_factor_setup_gone'

export const DASHBOARD_TWO_FACTOR_EXPIRED_REFUSAL: string = 'two_factor_expired'

export const DASHBOARD_TWO_FACTOR_PROBLEMS: Record<string, string> = {
  two_factor_code_wrong: 'That code is not right. Check the app and try the next one.',
  too_many_attempts: DASHBOARD_TWO_FACTOR_TOO_MANY,
  two_factor_setup_gone: 'That setup has expired. Start it again.',
  two_factor_expired: 'That sign-in took too long. Start again.',
  two_factor_on: 'Two-factor authentication is already on.',
  two_factor_off: 'Two-factor authentication is not on.',
  sign_in_stale: DASHBOARD_TWO_FACTOR_STALE_DESCRIPTION,
}

export const dashboardTwoFactorProblem = (refusal: string): string =>
  DASHBOARD_TWO_FACTOR_PROBLEMS[refusal] ??
  (refusal === DASHBOARD_TWO_FACTOR_TOO_MANY_STATUS
    ? DASHBOARD_TWO_FACTOR_TOO_MANY
    : DASHBOARD_TWO_FACTOR_FAILED)

export const DASHBOARD_TWO_FACTOR_CODE_COPY: Record<
  DashboardTwoFactorCodeMode,
  DashboardTwoFactorCodeCopy
> = {
  [DASHBOARD_TWO_FACTOR_CODE_MODES.DISABLE]: {
    title: 'Turn off two-factor authentication?',
    description:
      'Enter a code from your app or a backup code. Every other session of yours is signed out.',
    action: 'Turn off',
    failed: 'Two-factor authentication is still on',
    doneTitle: 'Two-factor authentication is off',
    doneDescription: 'Signing in no longer asks for a code. Your other sessions were signed out.',
  },
  [DASHBOARD_TWO_FACTOR_CODE_MODES.CODES]: {
    title: 'Make new backup codes?',
    description:
      'Enter a code from your app or a backup code. The backup codes you have now stop working.',
    action: 'Make new codes',
    failed: 'Backup codes not changed',
    doneTitle: 'New backup codes made',
    doneDescription: 'The codes you had before no longer work.',
  },
  [DASHBOARD_TWO_FACTOR_CODE_MODES.PROGRAMS_ON]: {
    title: 'Ask programs for your code?',
    description:
      'The command line and MCP clients then ask for your code each time they sign in, and their access lasts one hour. Enter a code from your app or a backup code.',
    action: 'Turn on',
    failed: 'Programs are not asked',
    doneTitle: 'Programs ask for your code',
    doneDescription: 'A program that signs in from now on can act for one hour.',
  },
  [DASHBOARD_TWO_FACTOR_CODE_MODES.PROGRAMS_OFF]: {
    title: 'Stop asking programs for your code?',
    description:
      'Programs then sign in without your code, and their keys work until you revoke them. Enter a code from your app or a backup code.',
    action: 'Turn off',
    failed: 'Programs are still asked',
    doneTitle: 'Programs no longer ask for your code',
    doneDescription: 'A program that signs in from now on keeps its key until you revoke it.',
  },
}

export const DASHBOARD_TWO_FACTOR_PROOF_LABEL: string = 'Code'

export const DASHBOARD_TWO_FACTOR_PROOF_PLACEHOLDER: string = '6 digits, or a backup code'

export const DASHBOARD_TWO_FACTOR_PROOF_MISSING: string =
  'Enter a code from your app, or a backup code.'

export const dashboardTwoFactorGateTitle = (workspace: string): string =>
  `${workspace} requires two-factor authentication`

export const DASHBOARD_TWO_FACTOR_GATE_WORKSPACE: string = 'This workspace'

export const DASHBOARD_TWO_FACTOR_GATE_DESCRIPTION: string =
  'Set it up for your account to open this workspace.'

export const DASHBOARD_TWO_FACTOR_GATE_SAVED_DESCRIPTION: string =
  'Two-factor authentication is on. Save these codes before you go on.'

export const DASHBOARD_TWO_FACTOR_GATE_START: string = 'Set up two-factor authentication'

export const DASHBOARD_TWO_FACTOR_GATE_OPEN: string = 'Open the workspace'

export const DASHBOARD_TWO_FACTOR_GATE_OTHERS: string = 'Or open another workspace'

export const DASHBOARD_TWO_FACTOR_GATE_SIGN_OUT: string = 'Sign out'

export const DASHBOARD_TWO_FACTOR_GATE_KEY: string = 'errors.dashboard.twoFactorRequired'

export const DASHBOARD_SECURITY_TAB_LABEL: string = 'Security'

export const DASHBOARD_SECURITY_RULE_LABEL: string = 'Require two-factor authentication'

export const DASHBOARD_SECURITY_RULE_HINT: string =
  'A member without it can open nothing here until they set it up. API keys keep working.'

export const DASHBOARD_SECURITY_OWNER_ONLY: string =
  'Only the owner of the workspace can change this.'

export const DASHBOARD_SECURITY_OWNER_FIRST: string =
  'Turn two-factor authentication on for your own account first.'

export const DASHBOARD_SECURITY_PROFILE_LINK: string = 'Open your profile'

export const DASHBOARD_SECURITY_MEMBERS_TITLE: string = 'Who has it on'

export const dashboardSecurityCount = (on: number, all: number): string =>
  `${on} of ${all} ${all === 1 ? 'member has' : 'members have'} two-factor authentication on.`

export const DASHBOARD_SECURITY_CONFIRM_TITLE: string = 'Require two-factor authentication?'

export const dashboardSecurityConfirmDescription = (missing: number): string =>
  missing === 0
    ? 'Everyone here has it on already. A new member sets it up before they can open the workspace.'
    : `${missing} ${missing === 1 ? 'member does' : 'members do'} not have it yet, and can open nothing in this workspace until they set it up.`

export const DASHBOARD_SECURITY_CONFIRM_ACTION: string = 'Require it'

export const DASHBOARD_SECURITY_RELAX_ACTION: string = 'Stop requiring it'

export const DASHBOARD_SECURITY_REQUIRED: string = 'Required'

export const DASHBOARD_SECURITY_OPTIONAL: string = 'Optional'

export const DASHBOARD_SECURITY_ON_TITLE: string = 'Two-factor authentication required'

export const DASHBOARD_SECURITY_ON_DESCRIPTION: string =
  'A member without it is asked to set it up before anything opens.'

export const DASHBOARD_SECURITY_OFF_TITLE: string = 'Two-factor authentication optional'

export const DASHBOARD_SECURITY_OFF_DESCRIPTION: string =
  'Everyone in the workspace can open it again, with or without it.'

export const DASHBOARD_SECURITY_FAILED: string = 'Rule not changed'

export const DASHBOARD_SECURITY_MEMBER_COLUMNS: DataColumn<DashboardSecurityMember>[] = [
  {
    id: 'member',
    header: 'Member',
    kind: DATA_CELL_KINDS.PRIMARY,
    width: 'w-[34%]',
    cell: (row) => (
      <span className="flex min-w-0 items-center gap-2.5">
        <EntityAvatar id={row.id} name={row.name} className="size-7" />
        <span className="min-w-0 truncate">{row.name}</span>
        {row.you ? <MetaChip>You</MetaChip> : null}
      </span>
    ),
  },
  {
    id: 'email',
    header: 'Email',
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.email,
  },
  {
    id: 'role',
    header: 'Role',
    kind: DATA_CELL_KINDS.BADGE,
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => (
      <Badge variant="neutral">{DASHBOARD_SETTINGS_ROLE_DETAILS[row.role].label}</Badge>
    ),
  },
  {
    id: 'two-factor',
    header: 'Two-factor',
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={row.twoFactor ? 'outlineGood' : 'outlineMuted'}>
        {row.twoFactor ? DASHBOARD_TWO_FACTOR_ON : DASHBOARD_TWO_FACTOR_OFF}
      </Badge>
    ),
  },
]
