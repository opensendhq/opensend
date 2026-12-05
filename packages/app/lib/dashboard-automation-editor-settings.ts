import {
  DASHBOARD_EDITOR_EXIT_JOINER,
  DASHBOARD_EDITOR_EXIT_SEPARATOR,
  DASHBOARD_EDITOR_WEEK_DAYS,
  DASHBOARD_EDITOR_WINDOW_FROM,
  DASHBOARD_EDITOR_WINDOW_TO,
} from '@/constants/dashboard-automation-editor'
import {
  DASHBOARD_EDITOR_SETTINGS_EXIT_INVALID,
  DASHBOARD_EDITOR_SETTINGS_NAME_MISSING,
  DASHBOARD_EDITOR_SETTINGS_WINDOW_INVALID,
  DASHBOARD_EDITOR_SETTINGS_ZONE_INVALID,
} from '@/constants/dashboard-automation-editor-copy'
import { editorNumber } from '@/lib/dashboard-automation-editor'
import type { DashboardEditorSettingsDraft } from '@/types/interfaces/dashboard-automation-editor'
import type {
  DashboardApiAutomation,
  DashboardApiAutomationSettings,
} from '@/types/types/dashboard-api'
import {
  DASHBOARD_AUTOMATION_DAYS_MAX,
  DASHBOARD_AUTOMATION_EXITS_MAX,
  DASHBOARD_CLOCK_LOCALE,
  DASHBOARD_CLOCK_TIME,
  DASHBOARD_EVENT_NAME,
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
  }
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
  if (draft.name.trim() === '') return DASHBOARD_EDITOR_SETTINGS_NAME_MISSING
  if (draft.timezone.trim() === '' || !isZone(draft.timezone.trim())) {
    return DASHBOARD_EDITOR_SETTINGS_ZONE_INVALID
  }
  if (draft.windowOn && !windowHolds(draft)) return DASHBOARD_EDITOR_SETTINGS_WINDOW_INVALID
  return exits.length > DASHBOARD_AUTOMATION_EXITS_MAX ||
    exits.some((name) => !DASHBOARD_EVENT_NAME.test(name))
    ? DASHBOARD_EDITOR_SETTINGS_EXIT_INVALID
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
})

export const editorZoneOptions = (zones: string[], current: string): SearchSelectOption[] =>
  [...new Set([current.trim(), DASHBOARD_UTC, ...zones])]
    .filter((zone) => zone !== '')
    .map((zone) => ({ value: zone, label: zone }))
