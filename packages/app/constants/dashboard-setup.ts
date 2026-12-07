import type {
  DashboardSetupFields,
  DashboardSetupSteps,
} from '@/types/interfaces/dashboard-setup'
import type { DashboardSetupField, DashboardSetupValues } from '@/types/types/dashboard-setup'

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

export const DASHBOARD_SETUP_TITLE: string = 'Set up'

export const DASHBOARD_SETUP_HEADING: string = 'Set up this server'

export const DASHBOARD_SETUP_DESCRIPTION: string = 'Make the account that owns it.'

export const DASHBOARD_SETUP_LOADING_TITLE: string = 'Opening the setup'

export const DASHBOARD_SETUP_LOADING_DESCRIPTION: string = 'One moment.'

export const DASHBOARD_SETUP_DONE_TITLE: string = 'This server is set up'

export const DASHBOARD_SETUP_DONE_DESCRIPTION: string = 'Its owner signs in from here.'

export const DASHBOARD_SETUP_DONE_NOTE: string =
  'The setup runs once, and it has been done. If the owner cannot sign in, the password command on the server sets a new password.'

export const DASHBOARD_SETUP_SIGN_IN: string = 'Go to sign in'

export const DASHBOARD_SETUP_CODE_LABEL: string = 'Setup code'

export const DASHBOARD_SETUP_CODE_HINT: string = 'The server printed it when it started.'

export const DASHBOARD_SETUP_COMPANY_LABEL: string = 'Company'

export const DASHBOARD_SETUP_COMPANY_HINT: string = 'Names your first workspace.'

export const DASHBOARD_SETUP_NAME_LABEL: string = 'Your name'

export const DASHBOARD_SETUP_NAME_HINT: string = 'Shown to the people you work with.'

export const DASHBOARD_SETUP_EMAIL_LABEL: string = 'Email'

export const DASHBOARD_SETUP_PASSWORD_LABEL: string = 'Choose a password'

export const DASHBOARD_SETUP_ACTION: string = 'Set up'

export const DASHBOARD_SETUP_SENDING_HEADING: string = 'How this server sends'

export const DASHBOARD_SETUP_SENDING_DESCRIPTION: string = 'Choose now, or later in Settings.'

export const DASHBOARD_SETUP_SENDING_LATER: string = 'Later'

export const DASHBOARD_SETUP_CODE_MISSING: string = 'Enter the setup code.'

export const DASHBOARD_SETUP_COMPANY_MISSING: string = 'Enter the name of your company.'

export const DASHBOARD_SETUP_EMAIL_BAD: string = 'Enter an email address, like you@example.com.'

export const DASHBOARD_SETUP_PASSWORD_WEAK: string = 'That password does not meet every rule below.'

export const DASHBOARD_SETUP_CODE_WRONG: string =
  'That is not the setup code of this server. Its owner command shows the code.'

export const DASHBOARD_SETUP_TAKEN: string =
  'This address already has an account here. The owner command on the server hands it the server.'

export const DASHBOARD_SETUP_TOO_MANY: string =
  'Too many tries at the setup code. Wait a few minutes and try again.'

export const DASHBOARD_SETUP_FAILED: string =
  'The server could not be set up. Try again in a moment.'

export const DASHBOARD_SETUP_DONE_REFUSAL: string = 'setup_done'

export const DASHBOARD_SETUP_FIELD_REFUSALS: Record<string, DashboardSetupField> = {
  setup_code_wrong: DASHBOARD_SETUP_FIELDS.CODE,
  account_exists: DASHBOARD_SETUP_FIELDS.EMAIL,
  password_weak: DASHBOARD_SETUP_FIELDS.PASSWORD,
}

export const DASHBOARD_SETUP_REFUSALS: Record<string, string> = {
  setup_code_wrong: DASHBOARD_SETUP_CODE_WRONG,
  account_exists: DASHBOARD_SETUP_TAKEN,
  password_weak: DASHBOARD_SETUP_PASSWORD_WEAK,
  too_many_attempts: DASHBOARD_SETUP_TOO_MANY,
}
