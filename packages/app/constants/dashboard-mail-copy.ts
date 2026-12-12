import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_EMAILS_DESCRIPTION = (): string =>
  m['dashboard.mailCopy.emailsDescription']()

export const DASHBOARD_EMAILS_SEARCH_LABEL = (): string =>
  m['dashboard.mailCopy.emailsSearchLabel']()

export const DASHBOARD_EMAILS_SEARCH_PLACEHOLDER = (): string =>
  m['dashboard.mailCopy.emailsSearchPlaceholder']()

export const DASHBOARD_EMAILS_MODE_LABEL = (): string => m['dashboard.mailCopy.emailsModeLabel']()

export const DASHBOARD_EMAIL_SEND_TITLE = (): string => m['dashboard.mailCopy.emailSendTitle']()

export const DASHBOARD_EMAIL_SEND_DESCRIPTION = (): string =>
  m['dashboard.mailCopy.emailSendDescription']()

export const DASHBOARD_EMAIL_QUEUED_TITLE = (): string => m['dashboard.mailCopy.emailQueuedTitle']()

export const DASHBOARD_EMAIL_UNSENT_TITLE = (): string => m['dashboard.mailCopy.emailUnsentTitle']()

export const DASHBOARD_EMAIL_UNSENT_DESCRIPTION = (): string =>
  m['dashboard.mailCopy.emailUnsentDescription']()

export const DASHBOARD_EMAIL_TOPIC_LABEL = (): string => m['dashboard.mailCopy.emailTopicLabel']()

export const DASHBOARD_EMAIL_EYEBROW = (): string => m['dashboard.mailCopy.emailEyebrow']()

export const DASHBOARD_EMAIL_DESCRIPTION = (): string => m['dashboard.mailCopy.emailDescription']()

export const DASHBOARD_EMAIL_RESCHEDULE = (): string => m['dashboard.mailCopy.emailReschedule']()

export const DASHBOARD_EMAIL_CANCEL = (): string => m['dashboard.mailCopy.emailCancel']()

export const DASHBOARD_EMAIL_EVENTS_TITLE = (): string => m['dashboard.mailCopy.emailEventsTitle']()

export const DASHBOARD_EMAIL_EVENTS_DESCRIPTION = (): string =>
  m['dashboard.mailCopy.emailEventsDescription']()

export const DASHBOARD_RECEIVED_DESCRIPTION = (): string =>
  m['dashboard.mailCopy.receivedDescription']()

export const DASHBOARD_RECEIVED_SEARCH_LABEL = (): string =>
  m['dashboard.mailCopy.receivedSearchLabel']()

export const DASHBOARD_RECEIVED_SEARCH_PLACEHOLDER = (): string =>
  m['dashboard.mailCopy.receivedSearchPlaceholder']()

export const DASHBOARD_RECEIVED_EMAIL_EYEBROW = (): string =>
  m['dashboard.mailCopy.receivedEmailEyebrow']()

export const DASHBOARD_RECEIVED_EMAIL_DESCRIPTION = (): string =>
  m['dashboard.mailCopy.receivedEmailDescription']()

export const DASHBOARD_RECEIVED_FILES_TITLE = (): string =>
  m['dashboard.mailCopy.receivedFilesTitle']()

export const DASHBOARD_RECEIVED_FILES_DESCRIPTION = (): string =>
  m['dashboard.mailCopy.receivedFilesDescription']()

export const DASHBOARD_RECEIVED_FILES_EMPTY = (): string =>
  m['dashboard.mailCopy.receivedFilesEmpty']()

export const DASHBOARD_RECEIVED_FILE_UNNAMED = (): string =>
  m['dashboard.mailCopy.receivedFileUnnamed']()

export const DASHBOARD_RECEIVED_FILE_DOWNLOAD = (): string =>
  m['dashboard.mailCopy.receivedFileDownload']()

export const DASHBOARD_RECEIVED_FILE_FAILED = (): string =>
  m['dashboard.mailCopy.receivedFileFailed']()

export const DASHBOARD_RECEIVED_FILE_NO_LINK = (): string =>
  m['dashboard.mailCopy.receivedFileNoLink']()

export const dashboardReceivedFileDownload = (name: string): string =>
  m['dashboard.mailCopy.receivedFileDownloadFor']({ name })

export const DASHBOARD_RECEIVED_FILE_REMOVE = (): string =>
  m['dashboard.mailCopy.receivedFileRemove']()

export const dashboardReceivedFileRemove = (name: string): string =>
  m['dashboard.mailCopy.receivedFileRemoveFor']({ name })

export const dashboardReceivedFileRemoveTitle = (name: string): string =>
  m['dashboard.mailCopy.receivedFileRemoveTitle']({ name })

export const DASHBOARD_RECEIVED_FILE_REMOVE_DESCRIPTION = (): string =>
  m['dashboard.mailCopy.receivedFileRemoveDescription']()

export const DASHBOARD_RECEIVED_FILE_REMOVED = (): string =>
  m['dashboard.mailCopy.receivedFileRemoved']()

export const DASHBOARD_RECEIVED_FILE_REMOVED_DESCRIPTION = (): string =>
  m['dashboard.mailCopy.receivedFileRemovedDescription']()

export const DASHBOARD_RECEIVED_FILE_NOT_REMOVED = (): string =>
  m['dashboard.mailCopy.receivedFileNotRemoved']()

export const DASHBOARD_RECEIVED_DANGER_TITLE = (): string =>
  m['dashboard.mailCopy.receivedDangerTitle']()

export const DASHBOARD_RECEIVED_REMOVE_LABEL = (): string =>
  m['dashboard.mailCopy.receivedRemoveLabel']()

export const DASHBOARD_RECEIVED_REMOVE_HINT = (): string =>
  m['dashboard.mailCopy.receivedRemoveHint']()

export const DASHBOARD_RECEIVED_REMOVE_ACTION = (): string =>
  m['dashboard.mailCopy.receivedRemoveAction']()

export const DASHBOARD_RECEIVED_REMOVE_TITLE = (): string =>
  m['dashboard.mailCopy.receivedRemoveTitle']()

export const DASHBOARD_RECEIVED_REMOVE_DESCRIPTION = (): string =>
  m['dashboard.mailCopy.receivedRemoveDescription']()

export const DASHBOARD_RECEIVED_REMOVED = (): string => m['dashboard.mailCopy.receivedRemoved']()

export const DASHBOARD_RECEIVED_REMOVED_DESCRIPTION = (): string =>
  m['dashboard.mailCopy.receivedRemovedDescription']()

export const DASHBOARD_RECEIVED_NOT_REMOVED = (): string =>
  m['dashboard.mailCopy.receivedNotRemoved']()

export const DASHBOARD_SUPPRESSED_DESCRIPTION = (): string =>
  m['dashboard.mailCopy.suppressedDescription']()

export const DASHBOARD_SUPPRESSED_SEARCH_LABEL = (): string =>
  m['dashboard.mailCopy.suppressedSearchLabel']()

export const DASHBOARD_SUPPRESSED_SEARCH_PLACEHOLDER = (): string =>
  m['dashboard.mailCopy.suppressedSearchPlaceholder']()

export const DASHBOARD_SUPPRESSION_ADD_TITLE = (): string =>
  m['dashboard.mailCopy.suppressionAddTitle']()

export const DASHBOARD_SUPPRESSION_ADD_DESCRIPTION = (): string =>
  m['dashboard.mailCopy.suppressionAddDescription']()
