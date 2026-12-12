import type {
  DashboardSetupFields,
  DashboardSetupSteps,
} from '@/types/interfaces/dashboard-setup'
import type { DashboardSetupField, DashboardSetupValues } from '@/types/types/dashboard-setup'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_SETUP_FIELDS: DashboardSetupFields = {
  CODE: 'code',
  COMPANY: 'company',
  NAME: 'name',
  EMAIL: 'email',
  PASSWORD: 'password',
}

export const DASHBOARD_SETUP_STEPS: DashboardSetupSteps = {
  ACCOUNT: 'account',
  SENDING: 'sending',
}

export const DASHBOARD_SETUP_BLANK: DashboardSetupValues = {
  code: '',
  company: '',
  name: '',
  email: '',
  password: '',
}

export const DASHBOARD_SETUP_TITLE = (): string => m['dashboard.setup.title']()

export const DASHBOARD_SETUP_HEADING = (): string => m['dashboard.setup.heading']()

export const DASHBOARD_SETUP_DESCRIPTION = (): string => m['dashboard.setup.description']()

export const DASHBOARD_SETUP_LOADING_TITLE = (): string => m['dashboard.setup.loadingTitle']()

export const DASHBOARD_SETUP_LOADING_DESCRIPTION = (): string =>
  m['dashboard.setup.loadingDescription']()

export const DASHBOARD_SETUP_DONE_TITLE = (): string => m['dashboard.setup.doneTitle']()

export const DASHBOARD_SETUP_DONE_DESCRIPTION = (): string => m['dashboard.setup.doneDescription']()

export const DASHBOARD_SETUP_DONE_NOTE = (): string => m['dashboard.setup.doneNote']()

export const DASHBOARD_SETUP_SIGN_IN = (): string => m['dashboard.setup.signIn']()

export const DASHBOARD_SETUP_CODE_LABEL = (): string => m['dashboard.setup.codeLabel']()

export const DASHBOARD_SETUP_CODE_HINT = (): string => m['dashboard.setup.codeHint']()

export const DASHBOARD_SETUP_COMPANY_LABEL = (): string => m['dashboard.setup.companyLabel']()

export const DASHBOARD_SETUP_COMPANY_HINT = (): string => m['dashboard.setup.companyHint']()

export const DASHBOARD_SETUP_NAME_LABEL = (): string => m['dashboard.setup.nameLabel']()

export const DASHBOARD_SETUP_NAME_HINT = (): string => m['dashboard.setup.nameHint']()

export const DASHBOARD_SETUP_EMAIL_LABEL = (): string => m['dashboard.setup.emailLabel']()

export const DASHBOARD_SETUP_PASSWORD_LABEL = (): string => m['dashboard.setup.passwordLabel']()

export const DASHBOARD_SETUP_ACTION = (): string => m['dashboard.setup.action']()

export const DASHBOARD_SETUP_SENDING_HEADING = (): string => m['dashboard.setup.sendingHeading']()

export const DASHBOARD_SETUP_SENDING_DESCRIPTION = (): string =>
  m['dashboard.setup.sendingDescription']()

export const DASHBOARD_SETUP_SENDING_LATER = (): string => m['dashboard.setup.sendingLater']()

export const DASHBOARD_SETUP_CODE_MISSING = (): string => m['dashboard.setup.codeMissing']()

export const DASHBOARD_SETUP_COMPANY_MISSING = (): string => m['dashboard.setup.companyMissing']()

export const DASHBOARD_SETUP_EMAIL_BAD = (): string => m['dashboard.setup.emailBad']()

export const DASHBOARD_SETUP_PASSWORD_WEAK = (): string => m['dashboard.setup.passwordWeak']()

export const DASHBOARD_SETUP_CODE_WRONG = (): string => m['dashboard.setup.codeWrong']()

export const DASHBOARD_SETUP_TAKEN = (): string => m['dashboard.setup.taken']()

export const DASHBOARD_SETUP_TOO_MANY = (): string => m['dashboard.setup.tooMany']()

export const DASHBOARD_SETUP_FAILED = (): string => m['dashboard.setup.failed']()

export const DASHBOARD_SETUP_DONE_REFUSAL: string = 'setup_done'

export const DASHBOARD_SETUP_FIELD_REFUSALS: Record<string, DashboardSetupField> = {
  setup_code_wrong: DASHBOARD_SETUP_FIELDS.CODE,
  account_exists: DASHBOARD_SETUP_FIELDS.EMAIL,
  password_weak: DASHBOARD_SETUP_FIELDS.PASSWORD,
}

export const DASHBOARD_SETUP_REFUSALS: Record<string, () => string> = {
  setup_code_wrong: DASHBOARD_SETUP_CODE_WRONG,
  account_exists: DASHBOARD_SETUP_TAKEN,
  password_weak: DASHBOARD_SETUP_PASSWORD_WEAK,
  too_many_attempts: DASHBOARD_SETUP_TOO_MANY,
}
