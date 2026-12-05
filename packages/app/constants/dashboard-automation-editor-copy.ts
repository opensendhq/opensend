import { DASHBOARD_AUTOMATION_STEPS_MAX } from '@repo/api/constants/dashboard-automations'
import type { DashboardStepCounter } from '@repo/api/types/types/dashboard-automations'

export const DASHBOARD_EDITOR_TABS_LABEL: string = 'Parts of the automation'

export const DASHBOARD_EDITOR_FULL_REASON: string = `A flow takes at most ${DASHBOARD_AUTOMATION_STEPS_MAX} steps.`

export const DASHBOARD_EDITOR_PAUSED_FALLBACK: string =
  'It was paused because something it needs is gone. Fix it, then resume.'

export const DASHBOARD_EDITOR_STAT_ENTERED_DETAIL: string = 'Runs started so far'

export const DASHBOARD_EDITOR_STAT_ACTIVE_DETAIL: string = 'Running or waiting on a step'

export const DASHBOARD_EDITOR_STAT_NEVER_RAN: string = 'No run yet'

export const editorCompletedDetail = (share: string): string => `${share} of those who entered`

export const editorSentDetail = (ago: string): string => `Last run ${ago}`

export const DASHBOARD_EDITOR_SAVE_FAILED_TITLE: string = 'Flow not saved'

export const DASHBOARD_EDITOR_PUBLISHED_TITLE: string = 'Automation published'

export const editorPublishedDetail = (version: number): string =>
  `Version ${version} is the one that runs now.`

export const DASHBOARD_EDITOR_PUBLISH_FAILED_TITLE: string = 'Automation not published'

export const DASHBOARD_EDITOR_TEST_EMPTY_REASON: string = 'Add a step first.'

export const DASHBOARD_EDITOR_TEST_FAILED_TITLE: string = 'Test not run'

export const DASHBOARD_EDITOR_TEST_CLOSE: string = 'Close'

export const DASHBOARD_EDITOR_CANCEL: string = 'Cancel'

export const DASHBOARD_EDITOR_PAUSED_TITLE: string = 'Automation paused'

export const DASHBOARD_EDITOR_PAUSE_FAILED_TITLE: string = 'Automation not paused'

export const DASHBOARD_EDITOR_RESUMED_TITLE: string = 'Automation resumed'

export const DASHBOARD_EDITOR_RESUMED_DETAIL: string =
  'People enter it again, and those held in it move on.'

export const DASHBOARD_EDITOR_RESUME_FAILED_TITLE: string = 'Automation not resumed'

export const DASHBOARD_EDITOR_MORE_LABEL: string = 'More actions for this automation'

export const DASHBOARD_EDITOR_ENROLLED_TITLE: string = 'Run started'

export const editorEnrolledDetail = (email: string): string => `${email} entered the automation.`

export const DASHBOARD_EDITOR_ENROLL_FAILED_TITLE: string = 'Run not started'

export const DASHBOARD_EDITOR_DUPLICATED_TITLE: string = 'Automation duplicated'

export const DASHBOARD_EDITOR_DUPLICATED_DETAIL: string = 'You are on the copy now. It is a draft.'

export const DASHBOARD_EDITOR_DUPLICATE_FAILED_TITLE: string = 'Automation not duplicated'

export const editorDeleteTitle = (name: string): string => `Delete ${name}?`

export const DASHBOARD_EDITOR_DELETE_DESCRIPTION: string =
  'Everyone in it is taken out and nobody enters again. This cannot be undone.'

export const DASHBOARD_EDITOR_DELETE_ACTION: string = 'Delete automation'

export const DASHBOARD_EDITOR_DELETED_TITLE: string = 'Automation deleted'

export const DASHBOARD_EDITOR_DELETED_DETAIL: string = 'Everyone in it was taken out.'

export const DASHBOARD_EDITOR_DELETE_FAILED_TITLE: string = 'Automation not deleted'

export const DASHBOARD_EDITOR_GENERAL_PROBLEMS: string = 'Before this can be published:'

export const DASHBOARD_EDITOR_RENAME_FAILED_TITLE: string = 'Automation not renamed'

export const editorInspectorLabel = (title: string): string => `Settings of ${title}`

export const editorRemoveTitle = (title: string, count: number): string => {
  const rest = count - 1
  return `Remove ${title} and ${rest} ${rest === 1 ? 'step' : 'steps'} after it?`
}

export const editorCountLabel = (count: number, what: string): string =>
  `${count.toLocaleString()} ${what}`

export const DASHBOARD_EDITOR_FACT_LABELS: Record<DashboardStepCounter, string> = {
  entered: 'Entered',
  here: 'Waiting here',
  done: 'Went on',
  failed: 'Failed',
  skipped: 'Skipped',
  sent: 'Sent',
  delivered: 'Delivered',
  opened: 'Opened',
  clicked: 'Clicked',
  bounced: 'Bounced',
  complained: 'Marked as spam',
  yes: 'Yes',
  no: 'No',
}

export const DASHBOARD_EDITOR_CONTENT_LABEL: string = 'How the message is written'

export const DASHBOARD_EDITOR_TEMPLATE_LABEL: string = 'Template'

export const DASHBOARD_EDITOR_TEMPLATE_HINT: string = 'Sent in the version that is published.'

export const DASHBOARD_EDITOR_VARIABLES_LABEL: string = 'Values for the template'

export const DASHBOARD_EDITOR_VARIABLES_HINT: string =
  'One NAME=value a line. A value can hold slots such as {{first_name}}. A name without a value is filled from the contact or from what started the run.'

export const DASHBOARD_EDITOR_VARIABLES_PLACEHOLDER: string = 'PLAN={{plan}}'

export const DASHBOARD_EDITOR_HTML_LABEL: string = 'HTML'

export const DASHBOARD_EDITOR_HTML_EDITOR_LABEL: string = 'HTML of the email'

export const DASHBOARD_EDITOR_HTML_HINT: string =
  'Slots such as {{first_name}} are filled from the contact and from what started the run.'

export const DASHBOARD_EDITOR_PREVIEW_LABEL: string = 'Preview'

export const DASHBOARD_EDITOR_PREVIEW_EMPTY: string = 'Nothing written yet.'

export const DASHBOARD_EDITOR_TEXT_LABEL: string = 'Plain text'

export const DASHBOARD_EDITOR_TEXT_HINT: string = 'Shown by mail apps that do not render HTML.'

export const DASHBOARD_EDITOR_TEXT_PLACEHOLDER: string = 'Hello {{first_name}}, glad you are here.'

export const editorGroupLabel = (count: number): string => `Group of ${count}`

export const DASHBOARD_EDITOR_CONDITION_ADD_GROUP: string = 'Add a group'

export const DASHBOARD_EDITOR_FIELD_PLACEHOLDER: string = 'plan'

export const DASHBOARD_EDITOR_VALUE_PLACEHOLDER: string = 'pro'

export const DASHBOARD_EDITOR_EVENT_PICK: string = 'Pick or type an event'

export const DASHBOARD_EDITOR_FIELD_PICK: string = 'Pick or type a name'

export const DASHBOARD_EDITOR_DAYS_PLACEHOLDER: string = 'Any time'

export const DASHBOARD_EDITOR_NOT_LABEL: string = 'Not'

export const DASHBOARD_EDITOR_RUN_FILTER_LABEL: string = 'Status'

export const DASHBOARD_EDITOR_RUN_SEARCH_LABEL: string = 'Search runs'

export const editorRunRowLabel = (email: string): string => `Open the run of ${email}`

export const DASHBOARD_EDITOR_RUN_STARTED_LABEL: string = 'Started'

export const DASHBOARD_EDITOR_RUN_ENDED_LABEL: string = 'Ended'

export const DASHBOARD_EDITOR_RUN_WAKES_LABEL: string = 'Goes on'

export const DASHBOARD_EDITOR_RUN_SOURCE_LABEL: string = 'Started by'

export const DASHBOARD_EDITOR_RUN_VERSION_LABEL: string = 'Version'

export const DASHBOARD_EDITOR_RUN_ID_LABEL: string = 'Run ID'

export const DASHBOARD_EDITOR_RUN_NOT_YET: string = 'Not yet'

export const DASHBOARD_EDITOR_RUN_TEST_BADGE: string = 'Test'

export const DASHBOARD_EDITOR_RUN_CANCEL_KEEP: string = 'Keep it'

export const DASHBOARD_EDITOR_RUN_CANCELED_TITLE: string = 'Run cancelled'

export const editorRunCanceledDetail = (email: string): string =>
  `${email} is out of the automation.`

export const DASHBOARD_EDITOR_RUN_CANCEL_FAILED_TITLE: string = 'Run not cancelled'

export const DASHBOARD_EDITOR_RUN_RETRIED_TITLE: string = 'Run tried again'

export const DASHBOARD_EDITOR_RUN_RETRIED_DETAIL: string = 'It goes on from the step that failed.'

export const DASHBOARD_EDITOR_RUN_FAILED_AGAIN_TITLE: string = 'Run failed again'

export const DASHBOARD_EDITOR_RUN_FAILED_AGAIN_DETAIL: string = 'Its steps say what went wrong this time.'

export const DASHBOARD_EDITOR_RUN_RETRY_FAILED_TITLE: string = 'Run not tried again'

export const editorRunAt = (step: string): string => `At ${step}`

export const DASHBOARD_EDITOR_SETTINGS_ABOUT: string = 'About'

export const DASHBOARD_EDITOR_SETTINGS_NAME: string = 'Name'

export const DASHBOARD_EDITOR_SETTINGS_NAME_HINT: string = 'Shown in the list and on this page.'

export const DASHBOARD_EDITOR_SETTINGS_DESCRIPTION: string = 'Description'

export const DASHBOARD_EDITOR_SETTINGS_DESCRIPTION_HINT: string = 'A sentence about what it is for.'

export const DASHBOARD_EDITOR_SETTINGS_ENTRY: string = 'Who enters'

export const DASHBOARD_EDITOR_SETTINGS_ENTRY_HINT: string = 'These rules run once you publish.'

export const DASHBOARD_EDITOR_SETTINGS_ZONE: string = 'Time zone'

export const DASHBOARD_EDITOR_SETTINGS_ZONE_HINT: string =
  'Every time of day in this automation is read in it.'

export const DASHBOARD_EDITOR_SETTINGS_ZONE_PLACEHOLDER: string = 'Europe/London'

export const DASHBOARD_EDITOR_SETTINGS_ZONE_INVALID: string =
  'The time zone is not one we know. Try Europe/London.'

export const DASHBOARD_EDITOR_SETTINGS_REENTRY: string = 'Entering again'

export const DASHBOARD_EDITOR_SETTINGS_REENTRY_HINT: string =
  'What happens when the trigger fires for someone who was in it before.'

export const DASHBOARD_EDITOR_SETTINGS_REENTRY_DAYS: string = 'Days before entering again'

export const DASHBOARD_EDITOR_SETTINGS_REENTRY_DAYS_HINT: string =
  'Counted from the end of their last run. 0 for none.'

export const DASHBOARD_EDITOR_SETTINGS_WINDOW: string = 'Sending hours'

export const DASHBOARD_EDITOR_SETTINGS_WINDOW_SWITCH: string = 'Only send at certain hours'

export const DASHBOARD_EDITOR_SETTINGS_WINDOW_HINT: string =
  'An email that comes up outside them waits until they open.'

export const DASHBOARD_EDITOR_SETTINGS_WINDOW_DAYS: string = 'Days emails may go out'

export const DASHBOARD_EDITOR_SETTINGS_WINDOW_FROM: string = 'Opens at'

export const DASHBOARD_EDITOR_SETTINGS_WINDOW_TO: string = 'Closes at'

export const DASHBOARD_EDITOR_SETTINGS_WINDOW_INVALID: string =
  'The sending hours have to end after they start, on at least one day.'

export const DASHBOARD_EDITOR_SETTINGS_LEAVING: string = 'Leaving'

export const DASHBOARD_EDITOR_SETTINGS_EXIT: string = 'Events that take people out'

export const DASHBOARD_EDITOR_SETTINGS_EXIT_HINT: string =
  'Names separated by commas. A run ends when one of them arrives for its person.'

export const DASHBOARD_EDITOR_SETTINGS_EXIT_PLACEHOLDER: string = 'order.paid, account.closed'

export const DASHBOARD_EDITOR_SETTINGS_EXIT_INVALID: string =
  'The exit events take up to 10 names of letters, digits, dots, dashes, colons and underscores.'

export const DASHBOARD_EDITOR_SETTINGS_UNSUBSCRIBES: string = 'Respect unsubscribes'

export const DASHBOARD_EDITOR_SETTINGS_UNSUBSCRIBES_HINT: string =
  'Emails carry an unsubscribe link, and someone who unsubscribed leaves at the next email.'

export const DASHBOARD_EDITOR_SETTINGS_SAVE: string = 'Save'

export const DASHBOARD_EDITOR_SETTINGS_SAVED_TITLE: string = 'Settings saved'

export const DASHBOARD_EDITOR_SETTINGS_SAVED_DETAIL: string =
  'The name changes at once. The rules run once you publish.'

export const DASHBOARD_EDITOR_SETTINGS_FAILED_TITLE: string = 'Settings not saved'

export const DASHBOARD_EDITOR_SETTINGS_NAME_MISSING: string = 'The name cannot be empty.'

export const DASHBOARD_EDITOR_WEBHOOK_OFF: string = 'Disabled'

export const editorEventReceived = (count: number): string =>
  `Received ${count.toLocaleString()} times`

export const editorSubscribedCount = (count: number): string =>
  `${count.toLocaleString()} subscribed`

export const DASHBOARD_EDITOR_STEP_PLACEHOLDER: string = 'Choose an email'

export const DASHBOARD_EDITOR_AUDIENCE_PLACEHOLDER: string = 'Choose an audience'

export const DASHBOARD_EDITOR_NO_END_REASON: string = 'Every path already has its end.'

export const DASHBOARD_EDITOR_NOT_ADDED_TITLE: string = 'Step not added'

export const DASHBOARD_EDITOR_MESSAGE_LABEL: string = 'Message'

export const DASHBOARD_EDITOR_UNSAVED_REASON: string =
  'Your last change to the flow could not be saved. Try again in a moment.'

export const editorProblemHint = (step: string, message: string): string => `${step}: ${message}`

export const DASHBOARD_EDITOR_RUN_OPEN_EMAIL: string = 'Open the email'

export const DASHBOARD_EDITOR_SETTINGS_HOURS: string = 'Hours'

export const DASHBOARD_EDITOR_SOME_EMAIL: string = 'An email'

export const DASHBOARD_EDITOR_SOME_EVENT: string = 'an event'

export const DASHBOARD_EDITOR_SOME_AUDIENCE: string = 'an audience'

export const DASHBOARD_EDITOR_SUBSCRIBED_TEXT: string = 'Is subscribed'

export const editorContactConditionText = (compared: string): string => `Contact ${compared}`

export const editorWaitedConditionText = (event: string, compared: string): string =>
  `${event}: ${compared}`

export const editorEmailConditionText = (sender: string, happened: string): string =>
  `${sender} ${happened}`.trim()

export const editorEventConditionText = (event: string, days: number | undefined): string =>
  days ? `Sent ${event} in the last ${days} ${days === 1 ? 'day' : 'days'}` : `Sent ${event}`

export const editorAudienceConditionText = (audience: string): string => `In ${audience}`

export const editorNotText = (text: string): string => `Not: ${text}`

export const editorAndMore = (text: string, count: number): string => `${text} and ${count} more`

export const editorEventWithin = (event: string, duration: string): string =>
  `${event} within ${duration}`

export const editorTimeOnDays = (time: string, days: string): string => `${time} on ${days}`

export const DASHBOARD_EDITOR_OTHERWISE: string = 'Otherwise'

export const DASHBOARD_EDITOR_BRANCH_ADD: string = 'Add a path'

export const DASHBOARD_EDITOR_BRANCH_REMOVE: string = 'Remove this path'

export const DASHBOARD_EDITOR_BRANCH_NAME: string = 'Name of the path'

export const DASHBOARD_EDITOR_BRANCH_CONDITIONS: string = 'Taken when'

export const DASHBOARD_EDITOR_BRANCH_FULL: string = 'A branch takes eight paths at most.'

export const DASHBOARD_EDITOR_BRANCH_FEW: string = 'A branch keeps at least two paths.'

export const editorBranchName = (position: number): string => `Path ${position}`

export const editorPathsText = (count: number): string =>
  count === 1 ? '1 path' : `${count} paths`

export const editorDateAt = (date: string): string => `At ${date}`

export const editorDateOffset = (duration: string, before: boolean, date: string): string =>
  `${duration} ${before ? 'before' : 'after'} ${date}`

export const editorSetText = (what: string): string => `Set ${what}`

export const editorTemplateText = (name: string): string => `Template ${name}`

export const editorProblemsText = (message: string, rest: number): string =>
  `${message} And ${rest} more.`

export const editorContinuesAt = (title: string): string => `Continues at ${title}`

export const editorWaitingUntil = (label: string, moment: string): string =>
  `${label} until ${moment}`

export const editorOutcomeText = (label: string, detail: string): string => {
  if (!detail) return label
  return detail.toLowerCase().startsWith(label.toLowerCase()) ? detail : `${label}: ${detail}`
}
