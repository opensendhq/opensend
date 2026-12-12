export const DASHBOARD_EMAILS_DESCRIPTION: string = 'Every message this workspace has sent.'

export const DASHBOARD_EMAILS_SEARCH_LABEL: string = 'Search emails'

export const DASHBOARD_EMAILS_SEARCH_PLACEHOLDER: string = 'Search by recipient or subject'

export const DASHBOARD_EMAILS_MODE_LABEL: string = 'Mode'

export const DASHBOARD_EMAIL_SEND_TITLE: string = 'Send email'

export const DASHBOARD_EMAIL_SEND_DESCRIPTION: string = 'One message, now or at a time you set.'

export const DASHBOARD_EMAIL_QUEUED_TITLE: string = 'Email queued'

export const DASHBOARD_EMAIL_UNSENT_TITLE: string = 'Email not sent'

export const DASHBOARD_EMAIL_UNSENT_DESCRIPTION: string =
  'Nobody it is for gets its topic. It is kept as failed.'

export const DASHBOARD_EMAIL_TOPIC_LABEL: string = 'Topic'

export const DASHBOARD_EMAIL_EYEBROW: string = 'Email'

export const DASHBOARD_EMAIL_DESCRIPTION: string = 'Content, delivery and events for one message.'

export const DASHBOARD_EMAIL_RESCHEDULE: string = 'Reschedule'

export const DASHBOARD_EMAIL_CANCEL: string = 'Cancel email'

export const DASHBOARD_EMAIL_EVENTS_TITLE: string = 'Events'

export const DASHBOARD_EMAIL_EVENTS_DESCRIPTION: string = 'What happened to this message.'

export const DASHBOARD_RECEIVED_DESCRIPTION: string = 'Mail that arrived at your domains.'

export const DASHBOARD_RECEIVED_SEARCH_LABEL: string = 'Search received emails'

export const DASHBOARD_RECEIVED_SEARCH_PLACEHOLDER: string = 'Search by sender or subject'

export const DASHBOARD_RECEIVED_EMAIL_EYEBROW: string = 'Received email'

export const DASHBOARD_RECEIVED_EMAIL_DESCRIPTION: string = 'Who sent it, and what it says.'

export const DASHBOARD_RECEIVED_FILES_TITLE: string = 'Attachments'

export const DASHBOARD_RECEIVED_FILES_DESCRIPTION: string = 'The files that came with it.'

export const DASHBOARD_RECEIVED_FILES_EMPTY: string = 'No attachments'

export const DASHBOARD_RECEIVED_FILE_UNNAMED: string = 'Unnamed file'

export const DASHBOARD_RECEIVED_FILE_DOWNLOAD: string = 'Download'

export const DASHBOARD_RECEIVED_FILE_FAILED: string = 'File not downloaded'

export const DASHBOARD_RECEIVED_FILE_NO_LINK: string =
  'There is no link to this file right now. Try again in a moment.'

export const dashboardReceivedFileDownload = (name: string): string => `Download ${name}`

export const DASHBOARD_RECEIVED_FILE_REMOVE: string = 'Delete file'

export const dashboardReceivedFileRemove = (name: string): string => `Delete ${name}`

export const dashboardReceivedFileRemoveTitle = (name: string): string => `Delete ${name}?`

export const DASHBOARD_RECEIVED_FILE_REMOVE_DESCRIPTION: string =
  'The file is deleted for good. The email keeps its name in the list.'

export const DASHBOARD_RECEIVED_FILE_REMOVED: string = 'File deleted'

export const DASHBOARD_RECEIVED_FILE_REMOVED_DESCRIPTION: string =
  'The storage it took is free again.'

export const DASHBOARD_RECEIVED_FILE_NOT_REMOVED: string = 'File not deleted'

export const DASHBOARD_RECEIVED_DANGER_TITLE: string = 'Danger zone'

export const DASHBOARD_RECEIVED_REMOVE_LABEL: string = 'Delete this email'

export const DASHBOARD_RECEIVED_REMOVE_HINT: string =
  'The email and its files are deleted for good.'

export const DASHBOARD_RECEIVED_REMOVE_ACTION: string = 'Delete email'

export const DASHBOARD_RECEIVED_REMOVE_TITLE: string = 'Delete this email?'

export const DASHBOARD_RECEIVED_REMOVE_DESCRIPTION: string =
  'It and its files are deleted for good.'

export const DASHBOARD_RECEIVED_REMOVED: string = 'Email deleted'

export const DASHBOARD_RECEIVED_REMOVED_DESCRIPTION: string =
  'It still counts toward the received emails of its month.'

export const DASHBOARD_RECEIVED_NOT_REMOVED: string = 'Email not deleted'

export const DASHBOARD_SUPPRESSED_DESCRIPTION: string = 'Addresses you no longer send to.'

export const DASHBOARD_SUPPRESSED_SEARCH_LABEL: string = 'Search suppressed addresses'

export const DASHBOARD_SUPPRESSED_SEARCH_PLACEHOLDER: string = 'Search by address'

export const DASHBOARD_SUPPRESSION_ADD_TITLE: string = 'Suppress address'

export const DASHBOARD_SUPPRESSION_ADD_DESCRIPTION: string = 'Nothing is sent to it any more.'
