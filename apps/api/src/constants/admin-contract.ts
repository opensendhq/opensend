import type {
  AdminAccess,
  AdminChangeKinds,
  AdminChoices,
  AdminEmailOrigins,
  AdminErrorCodes,
  AdminQueryNames,
  AdminSignInMethods,
  AdminSystemMailHappenings,
  AdminSystemMailStatuses,
  AdminUsageStates,
  AdminUserFields,
  AdminVisitKinds,
  AdminWorkspaceFields,
} from '#api/types/interfaces/admin-contract'

export const ADMIN_USAGE_STATES: AdminUsageStates = {
  REPORTED: 'reported',
  WAITING: 'waiting',
  LOST: 'lost',
}

export const ADMIN_ACCESS: AdminAccess = {
  MARK_HEADER: 'X-Admin-Access',
  PASSED_VALUE: 'passed',
  REFUSED_VALUE: 'refused',
  REQUESTED_WITH_HEADER: 'X-Requested-With',
  REQUESTED_WITH_VALUE: 'XMLHttpRequest',
  RETURN_PARAM: 'to',
  SIGN_IN_STATUS: 401,
}

export const ADMIN_ERROR_CODES: AdminErrorCodes = {
  ADMIN_ACCESS_REQUIRED: 'ADMIN_ACCESS_REQUIRED',
  ADMIN_ACCESS_UNAVAILABLE: 'ADMIN_ACCESS_UNAVAILABLE',
  ADMIN_UNAVAILABLE: 'admin_unavailable',
  ADMIN_ORIGIN_REFUSED: 'admin_origin_refused',
  ADMIN_NOT_FOUND: 'admin_not_found',
  ADMIN_SIGNED_OUT: 'admin_signed_out',
  ADMIN_SIGN_IN_OFF: 'admin_sign_in_off',
  ADMIN_BAD_REQUEST: 'admin_bad_request',
  ADMIN_TOO_MANY_ATTEMPTS: 'admin_too_many_attempts',
  ADMIN_CODE_REFUSED: 'admin_code_refused',
  ADMIN_MAIL_OFF: 'admin_mail_off',
  ADMIN_FAILED: 'admin_failed',
  ADMIN_MISSING: 'admin_missing',
  ADMIN_CONFLICT: 'admin_conflict',
  ADMIN_TAKEN: 'admin_taken',
  ADMIN_OWNER_TWO_FACTOR: 'admin_owner_two_factor',
  ADMIN_BILLING_UNREACHABLE: 'admin_billing_unreachable',
}

export const ADMIN_QUERY: AdminQueryNames = {
  SEARCH: 'q',
  LIMIT: 'limit',
  OFFSET: 'offset',
  RANGE: 'range',
  FROM: 'from',
  TO: 'to',
  METHOD: 'method',
  VERIFIED: 'verified',
  TWO_FACTOR: 'twoFactor',
  PLAN: 'plan',
  COUNTRY: 'country',
  BROWSER: 'browser',
  SYSTEM: 'system',
  DEVICE: 'device',
  KIND: 'kind',
  SIGNED: 'signed',
  SURFACE: 'surface',
  NETWORK: 'network',
  STATUS: 'status',
  MODE: 'mode',
  REGION: 'region',
  RECEIVING: 'receiving',
  WORKSPACE: 'workspace',
  SPAM: 'spam',
  FILES: 'files',
  MAILBOX: 'mailbox',
  ORIGIN: 'origin',
  LETTER: 'letter',
  HAPPENED: 'happened',
  RECIPIENT: 'recipient',
}

export const ADMIN_CHOICES: AdminChoices = {
  YES: 'yes',
  NO: 'no',
}

export const ADMIN_SIGN_IN_METHODS: AdminSignInMethods = {
  CODE: 'code',
  GOOGLE: 'google',
  GITHUB: 'github',
  PASSWORD: 'password',
}

export const ADMIN_PAGE_SIZE: number = 25

export const ADMIN_PAGE_SIZE_MAX: number = 100

export const ADMIN_OFFSET_MAX: number = 1_000_000

export const ADMIN_SEARCH_MAX: number = 120

export const ADMIN_UNKNOWN: string = 'unknown'

export const ADMIN_NO_SOURCE: string = 'direct'

export const ADMIN_VISIT_KINDS: AdminVisitKinds = {
  PEOPLE: 'people',
  BOTS: 'bots',
  ALL: 'all',
}

export const ADMIN_SYSTEM_MAIL_STATUSES: AdminSystemMailStatuses = {
  COMPLAINED: 'complained',
  BOUNCED: 'bounced',
  FAILED: 'failed',
  SUPPRESSED: 'suppressed',
  REFUSED: 'refused',
  CLICKED: 'clicked',
  OPENED: 'opened',
  DELIVERED: 'delivered',
  DELAYED: 'delayed',
  SENT: 'sent',
  SENDING: 'sending',
}

export const ADMIN_SYSTEM_MAIL_HAPPENINGS: AdminSystemMailHappenings = {
  DELIVERED: 'delivered',
  OPENED: 'opened',
  CLICKED: 'clicked',
  DELAYED: 'delayed',
  BOUNCED: 'bounced',
  COMPLAINED: 'complained',
  SUPPRESSED: 'suppressed',
  FAILED: 'failed',
  PROBLEM: 'problem',
}

export const ADMIN_EMAIL_ORIGINS: AdminEmailOrigins = {
  API: 'api',
  BROADCAST: 'broadcast',
  AUTOMATION: 'automation',
}

export const ADMIN_CHANGE_KINDS: AdminChangeKinds = {
  WORKSPACE: 'workspace',
  USER: 'user',
}

export const ADMIN_WORKSPACE_FIELDS: AdminWorkspaceFields = {
  NAME: 'name',
  BILLING_EMAIL: 'billingEmail',
  REPLY_TO: 'replyTo',
  REQUIRE_TWO_FACTOR: 'requireTwoFactor',
}

export const ADMIN_USER_FIELDS: AdminUserFields = {
  NAME: 'name',
  EMAIL: 'email',
}

export const ADMIN_TWO_FACTOR_FIELD: string = 'twoFactor'

export const ADMIN_EDIT_BODY_MAX: number = 8192

export const ADMIN_EDIT_TEXT_MAX: number = 1000

export const ADMIN_EMAIL_MAX: number = 254

export const ADMIN_CHANGES_MAX: number = 25
