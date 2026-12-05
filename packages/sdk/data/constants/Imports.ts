export interface ImportStatuses {
    UPLOADING: 'uploading'
    QUEUED: 'queued'
    RUNNING: 'running'
    PARKED: 'parked'
    NEEDS_PASSWORD: 'needs-password'
    COMPLETED: 'completed'
    FAILED: 'failed'
    CANCELLED: 'cancelled'
}

export const IMPORT_STATUSES: ImportStatuses = {
    UPLOADING: 'uploading',
    QUEUED: 'queued',
    RUNNING: 'running',
    PARKED: 'parked',
    NEEDS_PASSWORD: 'needs-password',
    COMPLETED: 'completed',
    FAILED: 'failed',
    CANCELLED: 'cancelled'
}

export interface ImportFailureReasons {
  TOO_LARGE: 'too-large'
  UNPARSEABLE: 'unparseable'
  NO_DATE: 'no-date'
  STORAGE_ERROR: 'storage-error'
  UNREADABLE_ENTRY: 'unreadable-entry'
  ENCRYPTED_ENTRY: 'encrypted-entry'
  ARCHIVE_LIMIT: 'archive-limit'
}

export const IMPORT_FAILURE_REASONS: ImportFailureReasons = {
    TOO_LARGE: 'too-large',
    UNPARSEABLE: 'unparseable',
    NO_DATE: 'no-date',
    STORAGE_ERROR: 'storage-error',
    UNREADABLE_ENTRY: 'unreadable-entry',
    ENCRYPTED_ENTRY: 'encrypted-entry',
    ARCHIVE_LIMIT: 'archive-limit'
}

export interface ImportFormats {
    GMAIL: 'gmail'
    PLATFORM: 'platform'
    THUNDERBIRD: 'thunderbird'
    PROTON: 'proton'
    MBOX: 'mbox'
    EML: 'eml'
    IMAP: 'imap'
    MICROSOFT: 'microsoft'
}

export const IMPORT_FORMATS: ImportFormats = {
    GMAIL: 'gmail',
    PLATFORM: 'platform',
    THUNDERBIRD: 'thunderbird',
    PROTON: 'proton',
    MBOX: 'mbox',
    EML: 'eml',
    IMAP: 'imap',
    MICROSOFT: 'microsoft'
}

export interface MailboxImportSources {
    FILE: 'file'
    IMAP: 'imap'
    MICROSOFT: 'microsoft'
}

export const MAILBOX_IMPORT_SOURCES: MailboxImportSources = {
    FILE: 'file',
    IMAP: 'imap',
    MICROSOFT: 'microsoft'
}

export interface MailboxProviders {
    GMAIL: 'gmail'
    OUTLOOK: 'outlook'
    YAHOO: 'yahoo'
    AOL: 'aol'
    ICLOUD: 'icloud'
    FASTMAIL: 'fastmail'
    ZOHO: 'zoho'
    OPENEMAIL: 'openemail'
    OTHER: 'other'
}

export const MAILBOX_PROVIDERS: MailboxProviders = {
    GMAIL: 'gmail',
    OUTLOOK: 'outlook',
    YAHOO: 'yahoo',
    AOL: 'aol',
    ICLOUD: 'icloud',
    FASTMAIL: 'fastmail',
    ZOHO: 'zoho',
    OPENEMAIL: 'openemail',
    OTHER: 'other'
}

export interface MailboxSignIns {
    APP_PASSWORD: 'app-password'
    PASSWORD: 'password'
    MICROSOFT: 'microsoft'
}

export const MAILBOX_SIGN_INS: MailboxSignIns = {
    APP_PASSWORD: 'app-password',
    PASSWORD: 'password',
    MICROSOFT: 'microsoft'
}

export interface MailboxSecurities {
    TLS: 'tls'
    STARTTLS: 'starttls'
}

export const MAILBOX_SECURITIES: MailboxSecurities = {
    TLS: 'tls',
    STARTTLS: 'starttls'
}

export interface MailboxSettingsSources {
    PRESET: 'preset'
    MX: 'mx'
    AUTOCONFIG: 'autoconfig'
    SRV: 'srv'
    GIVEN: 'given'
}

export const MAILBOX_SETTINGS_SOURCES: MailboxSettingsSources = {
    PRESET: 'preset',
    MX: 'mx',
    AUTOCONFIG: 'autoconfig',
    SRV: 'srv',
    GIVEN: 'given'
}

export interface MailboxFolderRoles {
    INBOX: 'inbox'
    SENT: 'sent'
    DRAFTS: 'drafts'
    SPAM: 'spam'
    TRASH: 'trash'
    ARCHIVE: 'archive'
    ALL: 'all'
    FLAGGED: 'flagged'
    IMPORTANT: 'important'
    FOLDER: 'folder'
}

export const MAILBOX_FOLDER_ROLES: MailboxFolderRoles = {
    INBOX: 'inbox',
    SENT: 'sent',
    DRAFTS: 'drafts',
    SPAM: 'spam',
    TRASH: 'trash',
    ARCHIVE: 'archive',
    ALL: 'all',
    FLAGGED: 'flagged',
    IMPORTANT: 'important',
    FOLDER: 'folder'
}

export interface ImportPauseReasons {
    THROTTLED: 'throttled'
    DAILY_LIMIT: 'daily-limit'
    UNREACHABLE: 'unreachable'
    SIGN_IN: 'sign-in'
}

export const IMPORT_PAUSE_REASONS: ImportPauseReasons = {
    THROTTLED: 'throttled',
    DAILY_LIMIT: 'daily-limit',
    UNREACHABLE: 'unreachable',
    SIGN_IN: 'sign-in'
}

export interface ItemImportKinds {
    CALENDAR: 'calendar'
    CONTACTS: 'contacts'
}

export const ITEM_IMPORT_KINDS: ItemImportKinds = {
    CALENDAR: 'calendar',
    CONTACTS: 'contacts'
}

export interface ItemImportSources {
    FILE: 'file'
    TAKEOUT: 'takeout'
    CALDAV: 'caldav'
    CARDDAV: 'carddav'
    MICROSOFT: 'microsoft'
}

export const ITEM_IMPORT_SOURCES: ItemImportSources = {
    FILE: 'file',
    TAKEOUT: 'takeout',
    CALDAV: 'caldav',
    CARDDAV: 'carddav',
    MICROSOFT: 'microsoft'
}

export interface ItemImportStatuses {
    UPLOADING: 'uploading'
    QUEUED: 'queued'
    RUNNING: 'running'
    COMPLETED: 'completed'
    FAILED: 'failed'
    CANCELLED: 'cancelled'
    UNDONE: 'undone'
}

export const ITEM_IMPORT_STATUSES: ItemImportStatuses = {
    UPLOADING: 'uploading',
    QUEUED: 'queued',
    RUNNING: 'running',
    COMPLETED: 'completed',
    FAILED: 'failed',
    CANCELLED: 'cancelled',
    UNDONE: 'undone'
}

export interface ItemImportSkipReasons {
    UID_TAKEN: 'uid-taken'
    NO_START: 'no-start'
    DUPLICATE: 'duplicate'
    LIMIT: 'limit'
    INVALID: 'invalid'
    EMPTY: 'empty'
}

export const ITEM_IMPORT_SKIP_REASONS: ItemImportSkipReasons = {
    UID_TAKEN: 'uid-taken',
    NO_START: 'no-start',
    DUPLICATE: 'duplicate',
    LIMIT: 'limit',
    INVALID: 'invalid',
    EMPTY: 'empty'
}

export interface ProviderImportProviders {
    RESEND: 'resend'
    SENDGRID: 'sendgrid'
    POSTMARK: 'postmark'
    MAILGUN: 'mailgun'
    MAILCHIMP: 'mailchimp'
}

export const PROVIDER_IMPORT_PROVIDERS: ProviderImportProviders = {
    RESEND: 'resend',
    SENDGRID: 'sendgrid',
    POSTMARK: 'postmark',
    MAILGUN: 'mailgun',
    MAILCHIMP: 'mailchimp'
}

export interface ProviderImportResources {
  SUPPRESSIONS: 'suppressions'
  AUDIENCES: 'audiences'
  CONTACTS: 'contacts'
  TEMPLATES: 'templates'
  WEBHOOKS: 'webhooks'
  DOMAINS: 'domains'
  API_KEYS: 'api-keys'
}

export const PROVIDER_IMPORT_RESOURCES: ProviderImportResources = {
    SUPPRESSIONS: 'suppressions',
    AUDIENCES: 'audiences',
    CONTACTS: 'contacts',
    TEMPLATES: 'templates',
    WEBHOOKS: 'webhooks',
    DOMAINS: 'domains',
    API_KEYS: 'api-keys'
}

export interface ProviderImportStatuses {
  QUEUED: 'queued'
  RUNNING: 'running'
  COMPLETED: 'completed'
  FAILED: 'failed'
  CANCELLED: 'cancelled'
}

export const PROVIDER_IMPORT_STATUSES: ProviderImportStatuses = {
    QUEUED: 'queued',
    RUNNING: 'running',
    COMPLETED: 'completed',
    FAILED: 'failed',
    CANCELLED: 'cancelled'
}

export interface ProviderImportDomainStates {
  ABSENT: 'absent'
  ADDED: 'added'
  VERIFIED: 'verified'
}

export const PROVIDER_IMPORT_DOMAIN_STATES: ProviderImportDomainStates = {
    ABSENT: 'absent',
    ADDED: 'added',
    VERIFIED: 'verified'
}

export interface ImportHistoryStatuses {
    QUEUED: 'queued'
    RUNNING: 'running'
    PAUSED: 'paused'
    DONE: 'done'
    FAILED: 'failed'
    CANCELLED: 'cancelled'
}

export const IMPORT_HISTORY_STATUSES: ImportHistoryStatuses = {
    QUEUED: 'queued',
    RUNNING: 'running',
    PAUSED: 'paused',
    DONE: 'done',
    FAILED: 'failed',
    CANCELLED: 'cancelled'
}