import {
  DASHBOARD_EDITOR_CAP_EMAILS,
  DASHBOARD_EDITOR_CAP_WITHIN,
  DASHBOARD_EDITOR_EXIT_JOINER,
  DASHBOARD_EDITOR_EXIT_SEPARATOR,
  DASHBOARD_EDITOR_WEEK_DAYS,
  DASHBOARD_EDITOR_WINDOW_FROM,
  DASHBOARD_EDITOR_WINDOW_TO,
  DASHBOARD_EDITOR_ZONE_PROPERTY,
} from '@/constants/dashboard-automation-editor'
import {
  DASHBOARD_EDITOR_SETTINGS_CAP_INVALID,
  DASHBOARD_EDITOR_SETTINGS_EXIT_INVALID,
  DASHBOARD_EDITOR_SETTINGS_NAME_MISSING,
  DASHBOARD_EDITOR_SETTINGS_WINDOW_INVALID,
  DASHBOARD_EDITOR_SETTINGS_ZONE_INVALID,
  DASHBOARD_EDITOR_SETTINGS_ZONE_PROPERTY_INVALID,
} from '@/constants/dashboard-automation-editor-copy'
import { editorNumber } from '@/lib/dashboard-automation-editor'
import type { DashboardEditorSettingsDraft } from '@/types/interfaces/dashboard-automation-editor'
import type {
  DashboardApiAutomation,
  DashboardApiAutomationSettings,
} from '@/types/types/dashboard-api'
import {
  DASHBOARD_AUTOMATION_AMOUNT_MAX,
  DASHBOARD_AUTOMATION_DAYS_MAX,
  DASHBOARD_AUTOMATION_EXITS_MAX,
  DASHBOARD_AUTOMATION_WAIT_MAX_MS,
  DASHBOARD_CAP_ACTIONS,
  DASHBOARD_CAP_EMAILS_MAX,
  DASHBOARD_CAP_SCOPES,
  DASHBOARD_CLOCK_LOCALE,
  DASHBOARD_CLOCK_TIME,
  DASHBOARD_DURATION_MS,
  DASHBOARD_DURATION_UNITS,
  DASHBOARD_EVENT_NAME,
  DASHBOARD_PROPERTY_KEY,
  DASHBOARD_UTC,
} from '@repo/api/constants/dashboard-automations'
import type { SearchSelectOption } from '@repo/ui/types/interfaces/ui'

export const editorSettingsDraft = (
  automation: DashboardApiAutomation,
): DashboardEditorSettingsDraft => {
  const { settings } = automation
  return {
    name: automation.name,
    description: automation.description,
    timezone: settings.timezone,
    reentry: settings.reentry,
    reentryAfterDays: String(settings.reentryAfterDays),
    windowOn: settings.window !== null,
    windowDays: settings.window?.days ?? [...DASHBOARD_EDITOR_WEEK_DAYS],
    windowFrom: settings.window?.from ?? DASHBOARD_EDITOR_WINDOW_FROM,
    windowTo: settings.window?.to ?? DASHBOARD_EDITOR_WINDOW_TO,
    exitOn: settings.exitOn.join(DASHBOARD_EDITOR_EXIT_JOINER),
    respectUnsubscribes: settings.respectUnsubscribes,
    zoneOwn: settings.timezoneProperty !== null,
    zoneProperty: settings.timezoneProperty ?? DASHBOARD_EDITOR_ZONE_PROPERTY,
    capOn: settings.frequencyCap !== null,
    capEmails: String(settings.frequencyCap?.emails ?? DASHBOARD_EDITOR_CAP_EMAILS),
    capWithin: String(settings.frequencyCap?.within ?? DASHBOARD_EDITOR_CAP_WITHIN),
    capUnit: settings.frequencyCap?.unit ?? DASHBOARD_DURATION_UNITS.DAYS,
    capScope: settings.frequencyCap?.scope ?? DASHBOARD_CAP_SCOPES.WORKSPACE,
    capAction: settings.frequencyCap?.action ?? DASHBOARD_CAP_ACTIONS.SKIP,
  }
}

const capEmailsOf = (draft: DashboardEditorSettingsDraft): number | undefined =>
  editorNumber(draft.capEmails, 1, DASHBOARD_CAP_EMAILS_MAX)

const capWithinOf = (draft: DashboardEditorSettingsDraft): number | undefined =>
  editorNumber(draft.capWithin, 1, DASHBOARD_AUTOMATION_AMOUNT_MAX)

const capHolds = (draft: DashboardEditorSettingsDraft): boolean => {
  const within = capWithinOf(draft)
  return (
    capEmailsOf(draft) !== undefined &&
    within !== undefined &&
    within * DASHBOARD_DURATION_MS[draft.capUnit] <= DASHBOARD_AUTOMATION_WAIT_MAX_MS
  )
}

const isZone = (zone: string): boolean => {
  try {
    new Intl.DateTimeFormat(DASHBOARD_CLOCK_LOCALE, { timeZone: zone })
    return true
  } catch {
    return false
  }
}

const exitsOf = (text: string): string[] =>
  text
    .split(DASHBOARD_EDITOR_EXIT_SEPARATOR)
    .map((name) => name.trim())
    .filter((name) => name !== '')

const windowHolds = (draft: DashboardEditorSettingsDraft): boolean =>
  draft.windowDays.length > 0 &&
  DASHBOARD_CLOCK_TIME.test(draft.windowFrom) &&
  DASHBOARD_CLOCK_TIME.test(draft.windowTo) &&
  draft.windowFrom < draft.windowTo

export const editorSettingsProblem = (draft: DashboardEditorSettingsDraft): string | null => {
  const exits = exitsOf(draft.exitOn)
  if (draft.name.trim() === '') return DASHBOARD_EDITOR_SETTINGS_NAME_MISSING()
  if (draft.timezone.trim() === '' || !isZone(draft.timezone.trim())) {
    return DASHBOARD_EDITOR_SETTINGS_ZONE_INVALID()
  }
  if (draft.windowOn && !windowHolds(draft)) return DASHBOARD_EDITOR_SETTINGS_WINDOW_INVALID()
  if (draft.zoneOwn && !DASHBOARD_PROPERTY_KEY.test(draft.zoneProperty.trim())) {
    return DASHBOARD_EDITOR_SETTINGS_ZONE_PROPERTY_INVALID()
  }
  if (draft.capOn && !capHolds(draft)) return DASHBOARD_EDITOR_SETTINGS_CAP_INVALID()
  return exits.length > DASHBOARD_AUTOMATION_EXITS_MAX ||
    exits.some((name) => !DASHBOARD_EVENT_NAME.test(name))
    ? DASHBOARD_EDITOR_SETTINGS_EXIT_INVALID()
    : null
}

export const editorSettingsOf = (
  draft: DashboardEditorSettingsDraft,
): DashboardApiAutomationSettings => ({
  timezone: draft.timezone.trim(),
  reentry: draft.reentry,
  reentryAfterDays: editorNumber(draft.reentryAfterDays, 0, DASHBOARD_AUTOMATION_DAYS_MAX) ?? 0,
  window: draft.windowOn
    ? { days: draft.windowDays, from: draft.windowFrom, to: draft.windowTo }
    : null,
  exitOn: exitsOf(draft.exitOn),
  respectUnsubscribes: draft.respectUnsubscribes,
  frequencyCap: draft.capOn
    ? {
        emails: capEmailsOf(draft) ?? 1,
        within: capWithinOf(draft) ?? 1,
        unit: draft.capUnit,
        scope: draft.capScope,
        action: draft.capAction,
      }
    : null,
  timezoneProperty: draft.zoneOwn ? draft.zoneProperty.trim() : null,
})

export const editorZoneOptions = (zones: string[], current: string): SearchSelectOption[] =>
  [...new Set([current.trim(), DASHBOARD_UTC, ...zones])]
    .filter((zone) => zone !== '')
    .map((zone) => ({ value: zone, label: zone }))
