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

export interface MailboxImportSources {
    FILE: 'file'
    IMAP: 'imap'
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

export interface MailboxSignIns {
    APP_PASSWORD: 'app-password'
    PASSWORD: 'password'
    MICROSOFT: 'microsoft'
}

export interface MailboxSecurities {
    TLS: 'tls'
    STARTTLS: 'starttls'
}

export interface MailboxSettingsSources {
    PRESET: 'preset'
    MX: 'mx'
    AUTOCONFIG: 'autoconfig'
    SRV: 'srv'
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

export interface ImportPauseReasons {
    THROTTLED: 'throttled'
    DAILY_LIMIT: 'daily-limit'
    UNREACHABLE: 'unreachable'
    SIGN_IN: 'sign-in'
}

export interface ItemImportKinds {
    CALENDAR: 'calendar'
    CONTACTS: 'contacts'
}

export interface ItemImportSources {
    FILE: 'file'
    TAKEOUT: 'takeout'
    CALDAV: 'caldav'
    CARDDAV: 'carddav'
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

export interface ImportHistoryStatuses {
    QUEUED: 'queued'
    RUNNING: 'running'
    PAUSED: 'paused'
    DONE: 'done'
    FAILED: 'failed'
    CANCELLED: 'cancelled'
}
