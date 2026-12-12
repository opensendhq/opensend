export const DASHBOARD_API_KEYS_DESCRIPTION: string = 'Keys that let your programs send.'

export const DASHBOARD_API_KEY_ENROLL_FRAME: string = 'API keys'

export const DASHBOARD_API_KEY_ENROLL_TITLE: string = 'Enroll a Resend key'

export const DASHBOARD_API_KEY_ENROLL_DESCRIPTION: string =
  'Programs that hold it keep working here.'

export const DASHBOARD_API_KEY_ENROLL_NAME_LABEL: string = 'Name'

export const DASHBOARD_API_KEY_ENROLL_NAME_PLACEHOLDER: string = 'Billing service'

export const DASHBOARD_API_KEY_ENROLL_KEY_LABEL: string = 'Key'

export const DASHBOARD_API_KEY_ENROLL_KEY_PLACEHOLDER: string = 're_...'

export const DASHBOARD_API_KEY_ENROLL_NOTICE: string =
  'The key is checked with Resend and kept as a hash, with the access it has there. Mail you send with it here leaves from here. The key still works at Resend until you delete it there.'

export const DASHBOARD_API_KEY_ENROLL_SUBMIT: string = 'Enroll key'

export const DASHBOARD_API_KEYS_SEARCH_LABEL: string = 'Search API keys'

export const DASHBOARD_API_KEYS_SEARCH_PLACEHOLDER: string = 'Search by name or token'

export const DASHBOARD_API_KEYS_PERMISSION_LABEL: string = 'Permission'

export const DASHBOARD_API_KEY_CREATE_TITLE: string = 'Create an API key'

export const DASHBOARD_API_KEY_CREATE_DESCRIPTION: string =
  'Name it after the program that will hold it.'

export const DASHBOARD_API_KEY_CREATE_SUBMIT: string = 'Create key'

export const DASHBOARD_API_KEY_NAME_LABEL: string = 'Name'

export const DASHBOARD_API_KEY_NAME_PLACEHOLDER: string = 'Production server'

export const DASHBOARD_API_KEY_DOMAIN_LABEL: string = 'Domain'

export const DASHBOARD_API_KEY_ALL_DOMAINS_HINT: string = 'Can send from any verified domain.'

export const DASHBOARD_API_KEY_ONE_DOMAIN_HINT: string = 'Can send from this domain only.'

export const DASHBOARD_API_KEY_SHOWN_TITLE: string = 'Your new key'

export const DASHBOARD_API_KEY_SHOWN_DESCRIPTION: string = 'Copy it now. It is not shown again.'

export const DASHBOARD_API_KEY_SHOWN_NAME: string = 'API key'

export const DASHBOARD_API_KEY_SHOWN_NOTICE: string =
  'Anyone holding this key can send as you. Keep it out of the browser.'

export const DASHBOARD_API_KEY_REVOKE: string = 'Revoke'

export const DASHBOARD_API_KEY_REVOKE_ACTION: string = 'Revoke key'

export const DASHBOARD_API_KEY_REVOKE_DESCRIPTION: string =
  'Programs that use this key stop working at once. This cannot be undone.'

export const DASHBOARD_API_KEY_UNNAMED: string = 'this key'

export const dashboardApiKeyRevokeTitle = (name: string): string => `Revoke ${name}?`

export const dashboardApiKeyActionsLabel = (name: string): string => `Actions for ${name}`
