import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_KEY_ENV } from '@/constants/docs'
import { SITE_CLI_SESSIONS } from '@/constants/site-cli-sessions.generated'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteStep } from '@/types/interfaces/site'
import type { SiteCliStepIds } from '@/types/interfaces/site-cli'
import {
  ArrowsClockwise,
  Browser,
  HardDrives,
  ListMagnifyingGlass,
  LockKey,
  Package,
  PaperPlaneTilt,
  Prohibit,
  Vault,
  UserSwitch,
  XCircle,
} from '@phosphor-icons/react'
import { DASHBOARD_CLI_SESSION_IDS } from '@repo/api/constants/dashboard-cli-sessions'
import type { DashboardCliPrint } from '@repo/api/types/interfaces/dashboard-cli-sessions'
import { m } from '@repo/messages/paraglide/messages'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_CLI_BIN: string = DOCS_INDEX.cli.bin

export const SITE_CLI_CONFIG: string = `~/${DOCS_INDEX.cli.configFolder}/${SITE_CLI_BIN}/${DOCS_INDEX.cli.configName}`

export const SITE_CLI_INSTALL: string = [
  `npm install --global ${DOCS_INDEX.cli.package}`,
  `${SITE_CLI_BIN} login`,
].join('\n')

export const SITE_CLI_SERVER_LOGIN: string = `${SITE_CLI_BIN} login --api-url https://mail.example.com`

export const SITE_CLI_EXIT_HEAD = (): string[] => [
  m['site.cli.exitHead'](),
  m['site.cli.exitCodeHead'](),
  m['site.cli.exitMeaningHead'](),
]

export const SITE_CLI_EXIT_ROWS = (): string[][] =>
  DOCS_INDEX.cli.exits.map((exit) => [
    String(exit.code),
    exit.error ?? m['site.cli.exitNone'](),
    exit.meaning,
  ])

export const SITE_CLI_CLIENT_MARKS: Record<string, string> = {
  'claude-code': 'claude-code',
  'claude-desktop': 'claude',
  cursor: 'grok-build',
  vscode: 'github-copilot',
  codex: 'codex',
  gemini: 'gemini-cli',
}

export const siteCliPrints = (...ids: string[]): DashboardCliPrint[] =>
  ids.flatMap((id) => SITE_CLI_SESSIONS[id] ?? [])

export const SITE_CLI_HERO: DashboardCliPrint[] = siteCliPrints(
  DASHBOARD_CLI_SESSION_IDS.DOMAINS,
  DASHBOARD_CLI_SESSION_IDS.BOUNCED,
)

export const SITE_CLI_STEP_IDS: SiteCliStepIds = {
  INSTALL: 'install',
  SIGN_IN: 'sign-in',
  SEND: 'send',
  LOGS: 'logs',
}

export const SITE_CLI_SIGN_IN_STEP: number = 2

export const SITE_CLI_STEPS: SiteStep[] = [
  {
    id: SITE_CLI_STEP_IDS.INSTALL,
    icon: Package,
    title: () => m['site.cli.installTitle'](),
    line: () => m['site.cli.installLine']({ node: DOCS_INDEX.sdk.node }),
  },
  {
    id: SITE_CLI_STEP_IDS.SIGN_IN,
    icon: Browser,
    title: () => m['site.cli.signInTitle'](),
    line: () => m['site.cli.signInLine'](),
  },
  {
    id: SITE_CLI_STEP_IDS.SEND,
    icon: PaperPlaneTilt,
    title: () => m['site.cli.sendTitle'](),
    line: () => m['site.cli.sendLine'](),
  },
  {
    id: SITE_CLI_STEP_IDS.LOGS,
    icon: ListMagnifyingGlass,
    title: () => m['site.cli.logsTitle'](),
    line: () => m['site.cli.logsLine'](),
  },
]

export const SITE_CLI_JOB_FACTS: HomepageFact[] = [
  {
    id: 'secret',
    icon: Vault,
    title: () => m['site.cli.jobSecretTitle'](),
    line: () => m['site.cli.jobSecretLine']({ name: DOCS_KEY_ENV }),
  },
  {
    id: 'waits',
    icon: Prohibit,
    title: () => m['site.cli.jobWaitTitle'](),
    line: () => m['site.cli.jobWaitLine'](),
  },
  {
    id: 'once',
    icon: ArrowsClockwise,
    title: () => m['site.cli.jobOnceTitle'](),
    line: () => m['site.cli.jobOnceLine'](),
  },
  {
    id: 'exit',
    icon: XCircle,
    title: () => m['site.cli.jobExitTitle'](),
    line: () => m['site.cli.jobExitLine'](),
  },
]

export const SITE_CLI_PROFILE_FACTS: HomepageFact[] = [
  {
    id: 'private',
    icon: LockKey,
    title: () => m['site.cli.profilePrivateTitle'](),
    line: () => m['site.cli.profilePrivateLine']({ file: SITE_CLI_CONFIG }),
  },
  {
    id: 'server',
    icon: HardDrives,
    title: () => m['site.cli.profileServerTitle'](),
    line: () => m['site.cli.profileServerLine'](),
  },
  {
    id: 'switch',
    icon: UserSwitch,
    title: () => m['site.cli.profileSwitchTitle'](),
    line: () => m['site.cli.profileSwitchLine'](),
  },
]

export const siteCliQuestions = (commands: number): FaqEntry[] => [
  { q: m['site.cli.everythingQ'](), a: m['site.cli.everythingA']({ count: commands }) },
  { q: m['site.cli.tryQ'](), a: m['site.cli.tryA']() },
  { q: m['site.cli.removeQ'](), a: m['site.cli.removeA']() },
  {
    q: m['site.cli.keyQ'](),
    a: m['site.cli.keyA']({ file: SITE_CLI_CONFIG, name: DOCS_KEY_ENV }),
  },
  { q: m['site.cli.serverQ'](), a: m['site.cli.serverA']({ command: SITE_CLI_SERVER_LOGIN }) },
  { q: m['site.cli.askQ'](), a: m['site.cli.askA']({ bin: SITE_CLI_BIN }) },
  { q: m['site.cli.completionQ'](), a: m['site.cli.completionA']({ bin: SITE_CLI_BIN }) },
  { q: m['site.cli.changeQ'](), a: m['site.cli.changeA']() },
]
