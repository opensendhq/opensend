import { getLocale } from '@repo/messages/paraglide/runtime'
import { DASHBOARD_AUTOMATION_STEPS_MAX } from '@repo/api/constants/dashboard-automations'
import type { DashboardStepCounter } from '@repo/api/types/types/dashboard-automations'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_EDITOR_TABS_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorTabsLabel']()

export const DASHBOARD_EDITOR_FULL_REASON = (): string =>
  m['dashboard.automationEditorCopy.editorFullReason']({
    automationStepsMax: DASHBOARD_AUTOMATION_STEPS_MAX,
  })

export const DASHBOARD_EDITOR_PAUSED_FALLBACK = (): string =>
  m['dashboard.automationEditorCopy.editorPausedFallback']()

export const DASHBOARD_EDITOR_STAT_ENTERED_DETAIL = (): string =>
  m['dashboard.automationEditorCopy.editorStatEnteredDetail']()

export const DASHBOARD_EDITOR_STAT_ACTIVE_DETAIL = (): string =>
  m['dashboard.automationEditorCopy.editorStatActiveDetail']()

export const DASHBOARD_EDITOR_STAT_NEVER_RAN = (): string =>
  m['dashboard.automationEditorCopy.editorStatNeverRan']()

export const editorCompletedDetail = (share: string): string =>
  m['dashboard.automationEditorCopy.editorCompletedDetail']({ share })

export const editorSentDetail = (ago: string): string =>
  m['dashboard.automationEditorCopy.editorSentDetail']({ ago })

export const DASHBOARD_EDITOR_SAVE_FAILED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorSaveFailedTitle']()

export const DASHBOARD_EDITOR_PUBLISHED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorPublishedTitle']()

export const editorPublishedDetail = (version: number): string =>
  m['dashboard.automationEditorCopy.editorPublishedDetail']({ version })

export const DASHBOARD_EDITOR_PUBLISH_FAILED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorPublishFailedTitle']()

export const DASHBOARD_EDITOR_TEST_EMPTY_REASON = (): string =>
  m['dashboard.automationEditorCopy.editorTestEmptyReason']()

export const DASHBOARD_EDITOR_TEST_FAILED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorTestFailedTitle']()

export const DASHBOARD_EDITOR_TEST_CLOSE = (): string => m['common.actions.close']()

export const DASHBOARD_EDITOR_CANCEL = (): string => m['common.actions.cancel']()

export const DASHBOARD_EDITOR_PAUSED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorPausedTitle']()

export const DASHBOARD_EDITOR_PAUSE_FAILED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorPauseFailedTitle']()

export const DASHBOARD_EDITOR_RESUMED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorResumedTitle']()

export const DASHBOARD_EDITOR_RESUMED_DETAIL = (): string =>
  m['dashboard.automationEditorCopy.editorResumedDetail']()

export const DASHBOARD_EDITOR_RESUME_FAILED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorResumeFailedTitle']()

export const DASHBOARD_EDITOR_MORE_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorMoreLabel']()

export const DASHBOARD_EDITOR_ENROLLED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorEnrolledTitle']()

export const editorEnrolledDetail = (email: string): string =>
  m['dashboard.automationEditorCopy.editorEnrolledDetail']({ email })

export const DASHBOARD_EDITOR_ENROLL_FAILED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorEnrollFailedTitle']()

export const DASHBOARD_EDITOR_DUPLICATED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorDuplicatedTitle']()

export const DASHBOARD_EDITOR_DUPLICATED_DETAIL = (): string =>
  m['dashboard.automationEditorCopy.editorDuplicatedDetail']()

export const DASHBOARD_EDITOR_DUPLICATE_FAILED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorDuplicateFailedTitle']()

export const editorDeleteTitle = (name: string): string =>
  m['dashboard.automationEditorCopy.editorDeleteTitle']({ name })

export const DASHBOARD_EDITOR_DELETE_DESCRIPTION = (): string =>
  m['dashboard.automationEditorCopy.editorDeleteDescription']()

export const DASHBOARD_EDITOR_DELETE_ACTION = (): string =>
  m['dashboard.automationEditorCopy.editorDeleteAction']()

export const DASHBOARD_EDITOR_DELETED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorDeletedTitle']()

export const DASHBOARD_EDITOR_DELETED_DETAIL = (): string =>
  m['dashboard.automationEditorCopy.editorDeletedDetail']()

export const DASHBOARD_EDITOR_DELETE_FAILED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorDeleteFailedTitle']()

export const DASHBOARD_EDITOR_GENERAL_PROBLEMS = (): string =>
  m['dashboard.automationEditorCopy.editorGeneralProblems']()

export const DASHBOARD_EDITOR_RENAME_FAILED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorRenameFailedTitle']()

export const editorInspectorLabel = (title: string): string =>
  m['dashboard.automationEditorCopy.editorInspectorLabel']({ title })

export const editorRemoveTitle = (title: string, count: number): string => {
  const rest = count - 1
  return rest === 1
    ? m['dashboard.automationEditorCopy.editorRemoveTitle']({ title, rest })
    : m['dashboard.automationEditorCopy.editorRemoveTitle2']({ title, rest })
}

export const editorCountLabel = (count: number, what: string): string =>
  `${count.toLocaleString(getLocale())} ${what}`

export const DASHBOARD_EDITOR_FACT_LABELS = (): Record<DashboardStepCounter, string> => ({
  entered: m['dashboard.automationEditorCopy.editorFactLabels.entered'](),
  here: m['dashboard.automationEditorCopy.editorFactLabels.here'](),
  done: m['dashboard.automationEditorCopy.editorFactLabels.done'](),
  failed: m['dashboard.automationEditorCopy.editorFactLabels.failed'](),
  skipped: m['dashboard.automationEditorCopy.editorFactLabels.skipped'](),
  sent: m['dashboard.automationEditorCopy.editorFactLabels.sent'](),
  delivered: m['dashboard.automationEditorCopy.editorFactLabels.delivered'](),
  opened: m['dashboard.automationEditorCopy.editorFactLabels.opened'](),
  clicked: m['dashboard.automationEditorCopy.editorFactLabels.clicked'](),
  bounced: m['dashboard.automationEditorCopy.editorFactLabels.bounced'](),
  complained: m['dashboard.automationEditorCopy.editorFactLabels.complained'](),
  yes: m['dashboard.automationEditorCopy.editorFactLabels.yes'](),
  no: m['dashboard.automationEditorCopy.editorFactLabels.no'](),
})

export const DASHBOARD_EDITOR_CONTENT_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorContentLabel']()

export const DASHBOARD_EDITOR_TEMPLATE_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorTemplateLabel']()

export const DASHBOARD_EDITOR_TEMPLATE_HINT = (): string =>
  m['dashboard.automationEditorCopy.editorTemplateHint']()

export const DASHBOARD_EDITOR_VARIABLES_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorVariablesLabel']()

export const DASHBOARD_EDITOR_VARIABLES_HINT = (): string =>
  m['dashboard.automationEditorCopy.editorVariablesHint']()

export const DASHBOARD_EDITOR_VARIABLES_PLACEHOLDER: string = 'PLAN={{plan}}'

export const DASHBOARD_EDITOR_HTML_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorHtmlLabel']()

export const DASHBOARD_EDITOR_HTML_EDITOR_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorHtmlEditorLabel']()

export const DASHBOARD_EDITOR_HTML_HINT = (): string =>
  m['dashboard.automationEditorCopy.editorHtmlHint']()

export const DASHBOARD_EDITOR_PREVIEW_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorPreviewLabel']()

export const DASHBOARD_EDITOR_PREVIEW_EMPTY = (): string =>
  m['dashboard.automationEditorCopy.editorPreviewEmpty']()

export const DASHBOARD_EDITOR_TEXT_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorTextLabel']()

export const DASHBOARD_EDITOR_TEXT_HINT = (): string =>
  m['dashboard.automationEditorCopy.editorTextHint']()

export const DASHBOARD_EDITOR_TEXT_PLACEHOLDER = (): string =>
  m['dashboard.automationEditorCopy.editorTextPlaceholder']()

export const editorGroupLabel = (count: number): string =>
  m['dashboard.automationEditorCopy.editorGroupLabel']({ count })

export const DASHBOARD_EDITOR_CONDITION_ADD_GROUP = (): string =>
  m['dashboard.automationEditorCopy.editorConditionAddGroup']()

export const DASHBOARD_EDITOR_FIELD_PLACEHOLDER = (): string =>
  m['dashboard.automationEditorCopy.editorFieldPlaceholder']()

export const DASHBOARD_EDITOR_VALUE_PLACEHOLDER = (): string =>
  m['dashboard.automationEditorCopy.editorValuePlaceholder']()

export const DASHBOARD_EDITOR_EVENT_PICK = (): string =>
  m['dashboard.automationEditorCopy.editorEventPick']()

export const DASHBOARD_EDITOR_FIELD_PICK = (): string =>
  m['dashboard.automationEditorCopy.editorFieldPick']()

export const DASHBOARD_EDITOR_DAYS_PLACEHOLDER = (): string =>
  m['dashboard.automationEditorCopy.editorDaysPlaceholder']()

export const DASHBOARD_EDITOR_NOT_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorNotLabel']()

export const DASHBOARD_EDITOR_RUN_FILTER_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorRunFilterLabel']()

export const DASHBOARD_EDITOR_RUN_SEARCH_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorRunSearchLabel']()

export const editorRunRowLabel = (email: string): string =>
  m['dashboard.automationEditorCopy.editorRunRowLabel']({ email })

export const DASHBOARD_EDITOR_RUN_STARTED_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorRunStartedLabel']()

export const DASHBOARD_EDITOR_RUN_ENDED_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorRunEndedLabel']()

export const DASHBOARD_EDITOR_RUN_WAKES_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorRunWakesLabel']()

export const DASHBOARD_EDITOR_RUN_SOURCE_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorRunSourceLabel']()

export const DASHBOARD_EDITOR_RUN_VERSION_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorRunVersionLabel']()

export const DASHBOARD_EDITOR_RUN_ID_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorRunIdLabel']()

export const DASHBOARD_EDITOR_RUN_NOT_YET = (): string =>
  m['dashboard.automationEditorCopy.editorRunNotYet']()

export const DASHBOARD_EDITOR_RUN_TEST_BADGE = (): string =>
  m['dashboard.automationEditorCopy.editorRunTestBadge']()

export const DASHBOARD_EDITOR_RUN_CANCEL_KEEP = (): string =>
  m['dashboard.automationEditorCopy.editorRunCancelKeep']()

export const DASHBOARD_EDITOR_RUN_CANCELED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorRunCanceledTitle']()

export const editorRunCanceledDetail = (email: string): string =>
  m['dashboard.automationEditorCopy.editorRunCanceledDetail']({ email })

export const DASHBOARD_EDITOR_RUN_CANCEL_FAILED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorRunCancelFailedTitle']()

export const DASHBOARD_EDITOR_RUN_RETRIED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorRunRetriedTitle']()

export const DASHBOARD_EDITOR_RUN_RETRIED_DETAIL = (): string =>
  m['dashboard.automationEditorCopy.editorRunRetriedDetail']()

export const DASHBOARD_EDITOR_RUN_FAILED_AGAIN_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorRunFailedAgainTitle']()

export const DASHBOARD_EDITOR_RUN_FAILED_AGAIN_DETAIL = (): string =>
  m['dashboard.automationEditorCopy.editorRunFailedAgainDetail']()

export const DASHBOARD_EDITOR_RUN_RETRY_FAILED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorRunRetryFailedTitle']()

export const editorRunAt = (step: string): string =>
  m['dashboard.automationEditorCopy.editorRunAt']({ step })

export const DASHBOARD_EDITOR_SETTINGS_ABOUT = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsAbout']()

export const DASHBOARD_EDITOR_SETTINGS_NAME = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsName']()

export const DASHBOARD_EDITOR_SETTINGS_NAME_HINT = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsNameHint']()

export const DASHBOARD_EDITOR_SETTINGS_DESCRIPTION = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsDescription']()

export const DASHBOARD_EDITOR_SETTINGS_DESCRIPTION_HINT = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsDescriptionHint']()

export const DASHBOARD_EDITOR_SETTINGS_ENTRY = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsEntry']()

export const DASHBOARD_EDITOR_SETTINGS_ENTRY_HINT = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsEntryHint']()

export const DASHBOARD_EDITOR_SETTINGS_ZONE = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsZone']()

export const DASHBOARD_EDITOR_SETTINGS_ZONE_HINT = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsZoneHint']()

export const DASHBOARD_EDITOR_SETTINGS_ZONE_PLACEHOLDER = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsZonePlaceholder']()

export const DASHBOARD_EDITOR_SETTINGS_ZONE_INVALID = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsZoneInvalid']()

export const DASHBOARD_EDITOR_SETTINGS_REENTRY = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsReentry']()

export const DASHBOARD_EDITOR_SETTINGS_REENTRY_HINT = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsReentryHint']()

export const DASHBOARD_EDITOR_SETTINGS_REENTRY_DAYS = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsReentryDays']()

export const DASHBOARD_EDITOR_SETTINGS_REENTRY_DAYS_HINT = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsReentryDaysHint']()

export const DASHBOARD_EDITOR_SETTINGS_WINDOW = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsWindow']()

export const DASHBOARD_EDITOR_SETTINGS_WINDOW_SWITCH = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsWindowSwitch']()

export const DASHBOARD_EDITOR_SETTINGS_WINDOW_HINT = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsWindowHint']()

export const DASHBOARD_EDITOR_SETTINGS_WINDOW_DAYS = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsWindowDays']()

export const DASHBOARD_EDITOR_SETTINGS_WINDOW_FROM = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsWindowFrom']()

export const DASHBOARD_EDITOR_SETTINGS_WINDOW_TO = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsWindowTo']()

export const DASHBOARD_EDITOR_SETTINGS_WINDOW_INVALID = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsWindowInvalid']()

export const DASHBOARD_EDITOR_SETTINGS_LEAVING = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsLeaving']()

export const DASHBOARD_EDITOR_SETTINGS_EXIT = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsExit']()

export const DASHBOARD_EDITOR_SETTINGS_EXIT_HINT = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsExitHint']()

export const DASHBOARD_EDITOR_SETTINGS_EXIT_PLACEHOLDER = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsExitPlaceholder']()

export const DASHBOARD_EDITOR_SETTINGS_EXIT_INVALID = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsExitInvalid']()

export const DASHBOARD_EDITOR_SETTINGS_UNSUBSCRIBES = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsUnsubscribes']()

export const DASHBOARD_EDITOR_SETTINGS_UNSUBSCRIBES_HINT = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsUnsubscribesHint']()

export const editorMarketingOff = (name: string): string =>
  m['dashboard.automationEditorCopy.editorMarketingOff']({
    name,
    setting: DASHBOARD_EDITOR_SETTINGS_UNSUBSCRIBES(),
  })

export const DASHBOARD_EDITOR_SETTINGS_SAVE = (): string => m['common.actions.save']()

export const DASHBOARD_EDITOR_SETTINGS_SAVED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsSavedTitle']()

export const DASHBOARD_EDITOR_SETTINGS_SAVED_DETAIL = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsSavedDetail']()

export const DASHBOARD_EDITOR_SETTINGS_FAILED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsFailedTitle']()

export const DASHBOARD_EDITOR_SETTINGS_NAME_MISSING = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsNameMissing']()

export const DASHBOARD_EDITOR_WEBHOOK_OFF = (): string =>
  m['dashboard.automationEditorCopy.editorWebhookOff']()

export const editorEventReceived = (count: number): string =>
  m['dashboard.automationEditorCopy.editorEventReceived']({ count: count.toLocaleString(getLocale()) })

export const editorSubscribedCount = (count: number): string =>
  m['dashboard.automationEditorCopy.editorSubscribedCount']({ count: count.toLocaleString(getLocale()) })

export const DASHBOARD_EDITOR_STEP_PLACEHOLDER = (): string =>
  m['dashboard.automationEditorCopy.editorStepPlaceholder']()

export const DASHBOARD_EDITOR_AUDIENCE_PLACEHOLDER = (): string =>
  m['dashboard.automationEditorCopy.editorAudiencePlaceholder']()

export const DASHBOARD_EDITOR_NO_END_REASON = (): string =>
  m['dashboard.automationEditorCopy.editorNoEndReason']()

export const DASHBOARD_EDITOR_NOT_ADDED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorNotAddedTitle']()

export const DASHBOARD_EDITOR_MESSAGE_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorMessageLabel']()

export const DASHBOARD_EDITOR_UNSAVED_REASON = (): string =>
  m['dashboard.automationEditorCopy.editorUnsavedReason']()

export const editorProblemHint = (step: string, message: string): string => `${step}: ${message}`

export const DASHBOARD_EDITOR_RUN_OPEN_EMAIL = (): string =>
  m['dashboard.automationEditorCopy.editorRunOpenEmail']()

export const DASHBOARD_EDITOR_SETTINGS_HOURS = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsHours']()

export const DASHBOARD_EDITOR_SOME_EMAIL = (): string =>
  m['dashboard.automationEditorCopy.editorSomeEmail']()

export const DASHBOARD_EDITOR_SOME_EVENT: string = 'an event'

export const DASHBOARD_EDITOR_SOME_AUDIENCE = (): string =>
  m['dashboard.automationEditorCopy.editorSomeAudience']()

export const DASHBOARD_EDITOR_SUBSCRIBED_TEXT = (): string =>
  m['dashboard.automationEditorCopy.editorSubscribedText']()

export const editorContactConditionText = (compared: string): string =>
  m['dashboard.automationEditorCopy.editorContactConditionText']({ compared })

export const editorWaitedConditionText = (event: string, compared: string): string =>
  `${event}: ${compared}`

export const editorEmailConditionText = (sender: string, happened: string): string =>
  `${sender} ${happened}`.trim()

export const editorEventConditionText = (event: string, days: number | undefined): string =>
  days
    ? days === 1
      ? m['dashboard.automationEditorCopy.editorEventConditionText']({ event, days })
      : m['dashboard.automationEditorCopy.editorEventConditionText2']({ event, days })
    : m['dashboard.automationEditorCopy.editorEventConditionText3']({ event })

export const editorAudienceConditionText = (audience: string): string =>
  m['dashboard.automationEditorCopy.editorAudienceConditionText']({ audience })

export const editorNotText = (text: string): string =>
  m['dashboard.automationEditorCopy.editorNotText']({ text })

export const editorAndMore = (text: string, count: number): string =>
  m['dashboard.automationEditorCopy.editorAndMore']({ text, count })

export const editorEventWithin = (event: string, duration: string): string =>
  m['dashboard.automationEditorCopy.editorEventWithin']({ event, duration })

export const editorTimeOnDays = (time: string, days: string): string =>
  m['dashboard.automationEditorCopy.editorTimeOnDays']({ time, days })

export const DASHBOARD_EDITOR_OTHERWISE = (): string =>
  m['dashboard.automationEditorCopy.editorOtherwise']()

export const DASHBOARD_EDITOR_BRANCH_ADD = (): string =>
  m['dashboard.automationEditorCopy.editorBranchAdd']()

export const DASHBOARD_EDITOR_BRANCH_REMOVE = (): string =>
  m['dashboard.automationEditorCopy.editorBranchRemove']()

export const DASHBOARD_EDITOR_BRANCH_NAME = (): string =>
  m['dashboard.automationEditorCopy.editorBranchName']()

export const DASHBOARD_EDITOR_BRANCH_CONDITIONS = (): string =>
  m['dashboard.automationEditorCopy.editorBranchConditions']()

export const DASHBOARD_EDITOR_BRANCH_FULL = (): string =>
  m['dashboard.automationEditorCopy.editorBranchFull']()

export const DASHBOARD_EDITOR_BRANCH_FEW = (): string =>
  m['dashboard.automationEditorCopy.editorBranchFew']()

export const editorBranchName = (position: number): string =>
  m['dashboard.automationEditorCopy.editorBranchNameDefault']({ position })

export const editorPathsText = (count: number): string =>
  count === 1
    ? m['dashboard.automationEditorCopy.editorPathsText']()
    : m['dashboard.automationEditorCopy.editorPathsText2']({ count })

export const editorDateAt = (date: string): string =>
  m['dashboard.automationEditorCopy.editorDateAt']({ date })

export const editorDateOffset = (duration: string, before: boolean, date: string): string =>
  before
    ? m['dashboard.automationEditorCopy.editorDateOffset']({ duration, date })
    : m['dashboard.automationEditorCopy.editorDateOffset2']({ duration, date })

export const editorSetText = (what: string): string =>
  m['dashboard.automationEditorCopy.editorSetText']({ what })

export const editorTemplateText = (name: string): string =>
  m['dashboard.automationEditorCopy.editorTemplateText']({ name })

export const editorProblemsText = (message: string, rest: number): string =>
  m['dashboard.automationEditorCopy.editorProblemsText']({ message, rest })

export const editorContinuesAt = (title: string): string =>
  m['dashboard.automationEditorCopy.editorContinuesAt']({ title })

export const editorWaitingUntil = (label: string, moment: string): string =>
  m['dashboard.automationEditorCopy.editorWaitingUntil']({ label, moment })

export const editorOutcomeText = (label: string, detail: string): string => {
  if (!detail) return label
  return detail.toLowerCase().startsWith(label.toLowerCase()) ? detail : `${label}: ${detail}`
}

export const editorAiAllowance = (calls: number): string =>
  m['dashboard.automationEditorCopy.editorAiAllowance']({ calls: calls.toLocaleString(getLocale()) })

export const editorBackTo = (title: string): string =>
  m['dashboard.automationEditorCopy.editorBackTo']({ title })

export const editorLoopText = (title: string, times: number): string =>
  times === 1
    ? m['dashboard.automationEditorCopy.editorLoopText']({ title })
    : m['dashboard.automationEditorCopy.editorLoopText2']({ title, times })

export const DASHBOARD_EDITOR_LOOP_UNSET_TEXT = (): string =>
  m['dashboard.automationEditorCopy.editorLoopUnsetText']()

export const editorAiText = (name: string, choices: number, fast: boolean): string =>
  `${choices > 0 ? m['dashboard.automationEditorCopy.editorAiText']({ choices, name }) : m['dashboard.automationEditorCopy.editorAiText2']({ name })}${fast ? m['dashboard.automationEditorCopy.editorAiText3']() : ''}`

export const DASHBOARD_EDITOR_AI_UNSET_TEXT = (): string =>
  m['dashboard.automationEditorCopy.editorAiUnsetText']()

export const DASHBOARD_EDITOR_SHARE_FIRST: number = 65

export const editorShareName = (position: number): string =>
  String.fromCharCode(DASHBOARD_EDITOR_SHARE_FIRST + position - 1)

export const editorShareText = (name: string, percent: number): string => `${name} ${percent}%`

export const DASHBOARD_EDITOR_SHARE_ADD = (): string =>
  m['dashboard.automationEditorCopy.editorShareAdd']()

export const DASHBOARD_EDITOR_SHARE_REMOVE = (): string =>
  m['dashboard.automationEditorCopy.editorShareRemove']()

export const DASHBOARD_EDITOR_SHARE_NAME = (): string =>
  m['dashboard.automationEditorCopy.editorShareName']()

export const DASHBOARD_EDITOR_SHARE_PERCENT = (): string =>
  m['dashboard.automationEditorCopy.editorSharePercent']()

export const DASHBOARD_EDITOR_SHARE_FULL = (): string =>
  m['dashboard.automationEditorCopy.editorShareFull']()

export const DASHBOARD_EDITOR_SHARE_FEW = (): string =>
  m['dashboard.automationEditorCopy.editorShareFew']()

export const editorSharesTotal = (total: number, whole: number): string =>
  total === whole
    ? m['dashboard.automationEditorCopy.editorSharesTotal']({ whole })
    : m['dashboard.automationEditorCopy.editorSharesTotal2']({ total, whole })

export const DASHBOARD_EDITOR_SHARE_EVEN = (): string =>
  m['dashboard.automationEditorCopy.editorShareEven']()

export const DASHBOARD_EDITOR_CHOICE_ADD = (): string =>
  m['dashboard.automationEditorCopy.editorChoiceAdd']()

export const DASHBOARD_EDITOR_CHOICE_REMOVE = (): string =>
  m['dashboard.automationEditorCopy.editorChoiceRemove']()

export const DASHBOARD_EDITOR_CHOICE_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorChoiceLabel']()

export const DASHBOARD_EDITOR_CHOICE_FULL = (): string =>
  m['dashboard.automationEditorCopy.editorChoiceFull']()

export const DASHBOARD_EDITOR_CHOICE_PLACEHOLDER = (): string =>
  m['dashboard.automationEditorCopy.editorChoicePlaceholder']()

export const editorChoiceName = (position: number): string =>
  m['dashboard.automationEditorCopy.editorChoiceName']({ position })

export const DASHBOARD_EDITOR_SETTINGS_OWN_ZONE = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsOwnZone']()

export const DASHBOARD_EDITOR_SETTINGS_OWN_ZONE_HINT = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsOwnZoneHint']()

export const DASHBOARD_EDITOR_SETTINGS_ZONE_PROPERTY = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsZoneProperty']()

export const DASHBOARD_EDITOR_SETTINGS_ZONE_PROPERTY_PLACEHOLDER: string = 'timezone'

export const DASHBOARD_EDITOR_SETTINGS_ZONE_PROPERTY_INVALID = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsZonePropertyInvalid']()

export const DASHBOARD_EDITOR_SETTINGS_CAP = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsCap']()

export const DASHBOARD_EDITOR_SETTINGS_CAP_SWITCH = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsCapSwitch']()

export const DASHBOARD_EDITOR_SETTINGS_CAP_HINT = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsCapHint']()

export const DASHBOARD_EDITOR_SETTINGS_CAP_EMAILS = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsCapEmails']()

export const DASHBOARD_EDITOR_SETTINGS_CAP_EMAILS_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsCapEmailsLabel']()

export const DASHBOARD_EDITOR_SETTINGS_CAP_WITHIN_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsCapWithinLabel']()

export const DASHBOARD_EDITOR_SETTINGS_CAP_UNIT_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsCapUnitLabel']()

export const DASHBOARD_EDITOR_SETTINGS_CAP_EMAILS_WORD = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsCapEmailsWord']()

export const DASHBOARD_EDITOR_SETTINGS_CAP_SCOPE = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsCapScope']()

export const DASHBOARD_EDITOR_SETTINGS_CAP_ACTION = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsCapAction']()

export const DASHBOARD_EDITOR_SETTINGS_CAP_INVALID = (): string =>
  m['dashboard.automationEditorCopy.editorSettingsCapInvalid']()

export const DASHBOARD_EDITOR_MORE_VERSIONS = (): string =>
  m['dashboard.automationEditorCopy.editorMoreVersions']()

export const DASHBOARD_EDITOR_VERSIONS_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorVersionsTitle']()

export const DASHBOARD_EDITOR_VERSIONS_DESCRIPTION = (): string =>
  m['dashboard.automationEditorCopy.editorVersionsDescription']()

export const DASHBOARD_EDITOR_VERSIONS_EMPTY_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorVersionsEmptyTitle']()

export const DASHBOARD_EDITOR_VERSIONS_EMPTY_DETAIL = (): string =>
  m['dashboard.automationEditorCopy.editorVersionsEmptyDetail']()

export const DASHBOARD_EDITOR_VERSIONS_LOADING = (): string =>
  m['dashboard.automationEditorCopy.editorVersionsLoading']()

export const DASHBOARD_EDITOR_VERSION_TIME_UNKNOWN = (): string =>
  m['dashboard.automationEditorCopy.editorVersionTimeUnknown']()

export const DASHBOARD_EDITOR_VERSION_STARTS = (): string =>
  m['dashboard.automationEditorCopy.editorVersionStarts']()

export const DASHBOARD_EDITOR_VERSION_TRIGGER_UNKNOWN = (): string =>
  m['dashboard.automationEditorCopy.editorVersionTriggerUnknown']()

export const DASHBOARD_EDITOR_VERSION_STEPS = (): string =>
  m['dashboard.automationEditorCopy.editorVersionSteps']()

export const DASHBOARD_EDITOR_VERSION_NO_STEPS = (): string =>
  m['dashboard.automationEditorCopy.editorVersionNoSteps']()

export const DASHBOARD_EDITOR_RESTORE = (): string =>
  m['dashboard.automationEditorCopy.editorRestore']()

export const DASHBOARD_EDITOR_RESTORE_HINT = (): string =>
  m['dashboard.automationEditorCopy.editorRestoreHint']()

export const DASHBOARD_EDITOR_RESTORED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorRestoredTitle']()

export const editorRestoredDetail = (version: number): string =>
  m['dashboard.automationEditorCopy.editorRestoredDetail']({ version })

export const DASHBOARD_EDITOR_RESTORE_FAILED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorRestoreFailedTitle']()

export const DASHBOARD_EDITOR_DESIGN_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorDesignTitle']()

export const DASHBOARD_EDITOR_DESIGN_DESCRIPTION = (): string =>
  m['dashboard.automationEditorCopy.editorDesignDescription']()

export const DASHBOARD_EDITOR_DESIGN_TABS_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorDesignTabsLabel']()

export const DASHBOARD_EDITOR_DESIGN_OPEN = (): string =>
  m['dashboard.automationEditorCopy.editorDesignOpen']()

export const DASHBOARD_EDITOR_DESIGN_DONE = (): string =>
  m['dashboard.automationEditorCopy.editorDesignDone']()

export const DASHBOARD_EDITOR_DESIGN_HINT = (): string =>
  m['dashboard.automationEditorCopy.editorDesignHint']()

export const DASHBOARD_EDITOR_DESIGN_PREVIEW = (): string =>
  m['dashboard.automationEditorCopy.editorDesignPreview']()

export const DASHBOARD_EDITOR_DESIGN_SUBJECT = (): string =>
  m['dashboard.automationEditorCopy.editorDesignSubject']()

export const DASHBOARD_EDITOR_DESIGN_VARIABLES = (): string =>
  m['dashboard.automationEditorCopy.editorDesignVariables']()

export const DASHBOARD_EDITOR_DESIGN_NO_SUBJECT = (): string =>
  m['dashboard.automationEditorCopy.editorDesignNoSubject']()

export const DASHBOARD_EDITOR_DESIGN_SAVING = (): string =>
  m['dashboard.automationEditorCopy.editorDesignSaving']()

export const DASHBOARD_EDITOR_BACK_REASON = (): string =>
  m['dashboard.automationEditorCopy.editorBackReason']()

export const DASHBOARD_EDITOR_MORE_BACKFILL = (): string =>
  m['dashboard.automationEditorCopy.editorMoreBackfill']()

export const DASHBOARD_EDITOR_BACKFILL_NONE = (): string =>
  m['dashboard.automationEditorCopy.editorBackfillNone']()

export const DASHBOARD_EDITOR_BACKFILL_RUNNING_REASON = (): string =>
  m['dashboard.automationEditorCopy.editorBackfillRunningReason']()

export const DASHBOARD_EDITOR_BACKFILL_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorBackfillTitle']()

export const DASHBOARD_EDITOR_BACKFILL_DESCRIPTION = (): string =>
  m['dashboard.automationEditorCopy.editorBackfillDescription']()

export const DASHBOARD_EDITOR_BACKFILL_SUBMIT = (): string =>
  m['dashboard.automationEditorCopy.editorBackfillSubmit']()

export const DASHBOARD_EDITOR_BACKFILL_STARTED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorBackfillStartedTitle']()

export const DASHBOARD_EDITOR_BACKFILL_STARTED_DETAIL = (): string =>
  m['dashboard.automationEditorCopy.editorBackfillStartedDetail']()

export const DASHBOARD_EDITOR_BACKFILL_FAILED_TITLE = (): string =>
  m['dashboard.automationEditorCopy.editorBackfillFailedTitle']()

export const editorBackfillProgress = (checked: number, total: number, entered: number): string =>
  total === 0
    ? m['dashboard.automationEditorCopy.editorBackfillProgress']()
    : m['dashboard.automationEditorCopy.editorBackfillProgress2']({
        checked: checked.toLocaleString(getLocale()),
        total: total.toLocaleString(getLocale()),
        entered: entered.toLocaleString(getLocale()),
      })

export const DASHBOARD_EDITOR_VERSION_FLOW = (): string =>
  m['dashboard.automationEditorCopy.editorVersionFlow']()

export const DASHBOARD_EDITOR_COMPARE_LABEL = (): string =>
  m['dashboard.automationEditorCopy.editorCompareLabel']()

export const DASHBOARD_EDITOR_COMPARE_DRAFT: string = 'draft'

export const DASHBOARD_EDITOR_COMPARE_DRAFT_TEXT = (): string =>
  m['dashboard.automationEditorCopy.editorCompareDraftText']()

export const DASHBOARD_EDITOR_COMPARE_DRAFT_WHERE = (): string =>
  m['dashboard.automationEditorCopy.editorCompareDraftWhere']()

export const DASHBOARD_EDITOR_VERSION_SAME = (): string =>
  m['dashboard.automationEditorCopy.editorVersionSame']()

export const DASHBOARD_EDITOR_VERSION_ONLY_HERE = (): string =>
  m['dashboard.automationEditorCopy.editorVersionOnlyHere']()

export const DASHBOARD_EDITOR_VERSION_DIFFERENT = (): string =>
  m['dashboard.automationEditorCopy.editorVersionDifferent']()

export const editorVersionText = (version: number): string =>
  m['dashboard.automationEditorCopy.editorVersionText']({ version })

export const editorVersionWhere = (version: number): string =>
  m['dashboard.automationEditorCopy.editorVersionWhere']({ version })

export const editorOnlyIn = (where: string): string =>
  m['dashboard.automationEditorCopy.editorOnlyIn']({ where })

export const editorDifferentIn = (where: string): string =>
  m['dashboard.automationEditorCopy.editorDifferentIn']({ where })

export const editorMissingIn = (where: string): string =>
  m['dashboard.automationEditorCopy.editorMissingIn']({ where })

export const editorMatchesIt = (where: string): string =>
  m['dashboard.automationEditorCopy.editorMatchesIt']({
    where: where.charAt(0).toUpperCase(),
    where2: where.slice(1),
  })

export const editorStartsIn = (where: string): string =>
  m['dashboard.automationEditorCopy.editorStartsIn']({
    where: where.charAt(0).toUpperCase(),
    where2: where.slice(1),
  })
