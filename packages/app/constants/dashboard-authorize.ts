import type {
  DashboardAuthorizeChoice,
  DashboardAuthorizeOutcomes,
} from '@/types/interfaces/dashboard-authorize'
import { DASHBOARD_KEY_ACCESS } from '@repo/api/constants/dashboard-sets'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import type { DashboardOauthParty } from '@repo/api/types/interfaces/dashboard-oauth'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_AUTHORIZE_OUTCOMES: DashboardAuthorizeOutcomes = {
  ALLOWED: 'allowed',
  DENIED: 'denied',
}

export const DASHBOARD_AUTHORIZE_TITLE = (): string => m['dashboard.authorize.title']()

export const DASHBOARD_AUTHORIZE_LOADING_TITLE = (): string =>
  m['dashboard.authorize.loadingTitle']()

export const DASHBOARD_AUTHORIZE_LOADING_DESCRIPTION = (): string =>
  m['dashboard.authorize.loadingDescription']()

export const DASHBOARD_AUTHORIZE_BROKEN_TITLE = (): string => m['dashboard.authorize.brokenTitle']()

export const DASHBOARD_AUTHORIZE_BROKEN_DESCRIPTION = (): string =>
  m['dashboard.authorize.brokenDescription']()

export const DASHBOARD_AUTHORIZE_FRAMED = (): string => m['dashboard.authorize.framed']()

export const DASHBOARD_AUTHORIZE_WORKSPACE_LABEL = (): string =>
  m['dashboard.authorize.workspaceLabel']()

export const DASHBOARD_AUTHORIZE_ACCESS_LABEL = (): string => m['dashboard.authorize.accessLabel']()

export const DASHBOARD_AUTHORIZE_CHOICES: DashboardAuthorizeChoice[] = [
  {
    value: DASHBOARD_KEY_ACCESS.FULL,
    label: () => m['dashboard.authorize.choices.full.label'](),
    description: () => m['dashboard.authorize.choices.full.description'](),
  },
  {
    value: DASHBOARD_KEY_ACCESS.SENDING,
    label: () => m['dashboard.authorize.choices.sending.label'](),
    description: () => m['dashboard.authorize.choices.sending.description'](),
  },
]

export const DASHBOARD_AUTHORIZE_ALLOW = (): string => m['dashboard.authorize.allow']()

export const DASHBOARD_AUTHORIZE_DENY = (): string => m['dashboard.authorize.deny']()

export const DASHBOARD_AUTHORIZE_NOT_ALLOWED = (): string => m['dashboard.authorize.notAllowed']()

export const DASHBOARD_AUTHORIZE_FAILED = (): string => m['dashboard.authorize.failed']()

export const DASHBOARD_AUTHORIZE_DONE_TITLE = (): string => m['dashboard.authorize.doneTitle']()

export const DASHBOARD_AUTHORIZE_DENIED_TITLE = (): string => m['dashboard.authorize.deniedTitle']()

export const DASHBOARD_AUTHORIZE_FORBIDDEN_STATUS: number = 403

export const DASHBOARD_AUTHORIZE_CODE_STATUS: number = 422

export const DASHBOARD_AUTHORIZE_BUSY_STATUS: number = 429

export const DASHBOARD_AUTHORIZE_CODE_LABEL = (): string => m['dashboard.authorize.codeLabel']()

export const DASHBOARD_AUTHORIZE_CODE_PLACEHOLDER = (): string =>
  m['dashboard.authorize.codePlaceholder']()

export const DASHBOARD_AUTHORIZE_CODE_HINT = (): string => m['dashboard.authorize.codeHint']()

export const DASHBOARD_AUTHORIZE_CODE_NEEDED = (): string => m['dashboard.authorize.codeNeeded']()

export const DASHBOARD_AUTHORIZE_CODE_WRONG = (): string => m['dashboard.authorize.codeWrong']()

export const DASHBOARD_AUTHORIZE_CODE_BUSY = (): string => m['dashboard.authorize.codeBusy']()

export const dashboardAuthorizeHeading = (party: DashboardOauthParty): string =>
  party.app
    ? m['dashboard.authorize.headingApp']({ product: PRODUCT_NAME })
    : m['dashboard.authorize.heading']({
        client: party.local ? party.client : party.redirectHost,
        product: PRODUCT_NAME,
      })

export const dashboardAuthorizeIntro = (party: DashboardOauthParty): string => {
  if (party.local) return m['dashboard.authorize.intro']()
  return party.app
    ? m['dashboard.authorize.introApp']({ host: party.redirectHost })
    : m['dashboard.authorize.intro2']({ host: party.redirectHost })
}

export const dashboardAuthorizeNamed = (party: DashboardOauthParty): string =>
  party.app
    ? m['dashboard.authorize.namedApp']({ client: party.client })
    : m['dashboard.authorize.named']({ client: party.client, host: party.redirectHost })

export const dashboardAuthorizeDone = (client: string): string =>
  m['dashboard.authorize.done']({ client })

export const dashboardAuthorizeDenied = (client: string): string =>
  m['dashboard.authorize.denied']({ client })
