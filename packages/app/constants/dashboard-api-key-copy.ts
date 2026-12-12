import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_API_KEYS_DESCRIPTION = (): string =>
  m['dashboard.apiKeyCopy.apiKeysDescription']()

export const DASHBOARD_API_KEY_ENROLL_FRAME = (): string =>
  m['dashboard.apiKeyCopy.apiKeyEnrollFrame']()

export const DASHBOARD_API_KEY_ENROLL_TITLE = (): string =>
  m['dashboard.apiKeyCopy.apiKeyEnrollTitle']()

export const DASHBOARD_API_KEY_ENROLL_DESCRIPTION = (): string =>
  m['dashboard.apiKeyCopy.apiKeyEnrollDescription']()

export const DASHBOARD_API_KEY_ENROLL_NAME_LABEL = (): string =>
  m['dashboard.apiKeyCopy.apiKeyEnrollNameLabel']()

export const DASHBOARD_API_KEY_ENROLL_NAME_PLACEHOLDER = (): string =>
  m['dashboard.apiKeyCopy.apiKeyEnrollNamePlaceholder']()

export const DASHBOARD_API_KEY_ENROLL_KEY_LABEL = (): string =>
  m['dashboard.apiKeyCopy.apiKeyEnrollKeyLabel']()

export const DASHBOARD_API_KEY_ENROLL_KEY_PLACEHOLDER: string = 're_...'

export const DASHBOARD_API_KEY_ENROLL_NOTICE = (): string =>
  m['dashboard.apiKeyCopy.apiKeyEnrollNotice']()

export const DASHBOARD_API_KEY_ENROLL_SUBMIT = (): string =>
  m['dashboard.apiKeyCopy.apiKeyEnrollSubmit']()

export const DASHBOARD_API_KEYS_SEARCH_LABEL = (): string =>
  m['dashboard.apiKeyCopy.apiKeysSearchLabel']()

export const DASHBOARD_API_KEYS_SEARCH_PLACEHOLDER = (): string =>
  m['dashboard.apiKeyCopy.apiKeysSearchPlaceholder']()

export const DASHBOARD_API_KEYS_PERMISSION_LABEL = (): string =>
  m['dashboard.apiKeyCopy.apiKeysPermissionLabel']()

export const DASHBOARD_API_KEY_CREATE_TITLE = (): string =>
  m['dashboard.apiKeyCopy.apiKeyCreateTitle']()

export const DASHBOARD_API_KEY_CREATE_DESCRIPTION = (): string =>
  m['dashboard.apiKeyCopy.apiKeyCreateDescription']()

export const DASHBOARD_API_KEY_CREATE_SUBMIT = (): string =>
  m['dashboard.apiKeyCopy.apiKeyCreateSubmit']()

export const DASHBOARD_API_KEY_NAME_LABEL = (): string =>
  m['dashboard.apiKeyCopy.apiKeyNameLabel']()

export const DASHBOARD_API_KEY_NAME_PLACEHOLDER = (): string =>
  m['dashboard.apiKeyCopy.apiKeyNamePlaceholder']()

export const DASHBOARD_API_KEY_DOMAIN_LABEL = (): string =>
  m['dashboard.apiKeyCopy.apiKeyDomainLabel']()

export const DASHBOARD_API_KEY_ALL_DOMAINS_HINT = (): string =>
  m['dashboard.apiKeyCopy.apiKeyAllDomainsHint']()

export const DASHBOARD_API_KEY_ONE_DOMAIN_HINT = (): string =>
  m['dashboard.apiKeyCopy.apiKeyOneDomainHint']()

export const DASHBOARD_API_KEY_SHOWN_TITLE = (): string =>
  m['dashboard.apiKeyCopy.apiKeyShownTitle']()

export const DASHBOARD_API_KEY_SHOWN_DESCRIPTION = (): string =>
  m['dashboard.apiKeyCopy.apiKeyShownDescription']()

export const DASHBOARD_API_KEY_SHOWN_NAME = (): string =>
  m['dashboard.apiKeyCopy.apiKeyShownName']()

export const DASHBOARD_API_KEY_SHOWN_NOTICE = (): string =>
  m['dashboard.apiKeyCopy.apiKeyShownNotice']()

export const DASHBOARD_API_KEY_REVOKE = (): string => m['dashboard.apiKeyCopy.apiKeyRevoke']()

export const DASHBOARD_API_KEY_REVOKE_ACTION = (): string =>
  m['dashboard.apiKeyCopy.apiKeyRevokeAction']()

export const DASHBOARD_API_KEY_REVOKE_DESCRIPTION = (): string =>
  m['dashboard.apiKeyCopy.apiKeyRevokeDescription']()

export const DASHBOARD_API_KEY_UNNAMED = (): string => m['dashboard.apiKeyCopy.apiKeyUnnamed']()

export const dashboardApiKeyRevokeTitle = (name: string): string =>
  m['dashboard.apiKeyCopy.apiKeyRevokeTitle']({ name })

export const dashboardApiKeyActionsLabel = (name: string): string =>
  m['dashboard.apiKeyCopy.apiKeyActionsLabel']({ name })
