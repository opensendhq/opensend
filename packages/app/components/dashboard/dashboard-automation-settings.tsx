import { DashboardAutomationOptionSelect } from '@/components/dashboard/dashboard-automation-option-select'
import { DashboardAutomationWeekdays } from '@/components/dashboard/dashboard-automation-weekdays'
import {
  DASHBOARD_EDITOR_CAP_ACTION_OPTIONS,
  DASHBOARD_EDITOR_CAP_SCOPE_OPTIONS,
  DASHBOARD_EDITOR_REENTRY_OPTIONS,
  DASHBOARD_EDITOR_ZONE_PROPERTY,
} from '@/constants/dashboard-automation-editor'
import { DASHBOARD_EDITOR_UNIT_OPTIONS } from '@/constants/dashboard-automation-editor-fields'
import {
  DASHBOARD_EDITOR_SETTINGS_ABOUT,
  DASHBOARD_EDITOR_SETTINGS_CAP,
  DASHBOARD_EDITOR_SETTINGS_CAP_ACTION,
  DASHBOARD_EDITOR_SETTINGS_CAP_EMAILS,
  DASHBOARD_EDITOR_SETTINGS_CAP_EMAILS_LABEL,
  DASHBOARD_EDITOR_SETTINGS_CAP_EMAILS_WORD,
  DASHBOARD_EDITOR_SETTINGS_CAP_HINT,
  DASHBOARD_EDITOR_SETTINGS_CAP_SCOPE,
  DASHBOARD_EDITOR_SETTINGS_CAP_SWITCH,
  DASHBOARD_EDITOR_SETTINGS_CAP_UNIT_LABEL,
  DASHBOARD_EDITOR_SETTINGS_CAP_WITHIN_LABEL,
  DASHBOARD_EDITOR_SETTINGS_OWN_ZONE,
  DASHBOARD_EDITOR_SETTINGS_OWN_ZONE_HINT,
  DASHBOARD_EDITOR_SETTINGS_ZONE_PROPERTY,
  DASHBOARD_EDITOR_SETTINGS_ZONE_PROPERTY_PLACEHOLDER,
  DASHBOARD_EDITOR_SETTINGS_DESCRIPTION,
  DASHBOARD_EDITOR_SETTINGS_DESCRIPTION_HINT,
  DASHBOARD_EDITOR_SETTINGS_ENTRY,
  DASHBOARD_EDITOR_SETTINGS_ENTRY_HINT,
  DASHBOARD_EDITOR_SETTINGS_EXIT,
  DASHBOARD_EDITOR_SETTINGS_EXIT_HINT,
  DASHBOARD_EDITOR_SETTINGS_EXIT_PLACEHOLDER,
  DASHBOARD_EDITOR_SETTINGS_FAILED_TITLE,
  DASHBOARD_EDITOR_SETTINGS_HOURS,
  DASHBOARD_EDITOR_SETTINGS_LEAVING,
  DASHBOARD_EDITOR_SETTINGS_NAME,
  DASHBOARD_EDITOR_SETTINGS_NAME_HINT,
  DASHBOARD_EDITOR_SETTINGS_REENTRY,
  DASHBOARD_EDITOR_SETTINGS_REENTRY_DAYS,
  DASHBOARD_EDITOR_SETTINGS_REENTRY_DAYS_HINT,
  DASHBOARD_EDITOR_SETTINGS_REENTRY_HINT,
  DASHBOARD_EDITOR_SETTINGS_SAVE,
  DASHBOARD_EDITOR_SETTINGS_SAVED_DETAIL,
  DASHBOARD_EDITOR_SETTINGS_SAVED_TITLE,
  DASHBOARD_EDITOR_SETTINGS_UNSUBSCRIBES,
  DASHBOARD_EDITOR_SETTINGS_UNSUBSCRIBES_HINT,
  DASHBOARD_EDITOR_SETTINGS_WINDOW,
  DASHBOARD_EDITOR_SETTINGS_WINDOW_DAYS,
  DASHBOARD_EDITOR_SETTINGS_WINDOW_FROM,
  DASHBOARD_EDITOR_SETTINGS_WINDOW_HINT,
  DASHBOARD_EDITOR_SETTINGS_WINDOW_SWITCH,
  DASHBOARD_EDITOR_SETTINGS_WINDOW_TO,
  DASHBOARD_EDITOR_SETTINGS_ZONE,
  DASHBOARD_EDITOR_SETTINGS_ZONE_HINT,
  DASHBOARD_EDITOR_SETTINGS_ZONE_PLACEHOLDER,
} from '@/constants/dashboard-automation-editor-copy'
import { useDashboardAutomationStore } from '@/hooks/use-dashboard-automation-store'
import { editorClock, editorKeyName } from '@/lib/dashboard-automation-editor'
import {
  editorSettingsDraft,
  editorZoneOptions,
  editorSettingsOf,
  editorSettingsProblem,
} from '@/lib/dashboard-automation-editor-settings'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type {
  DashboardAutomationSettingsProps,
  DashboardEditorSettingsDraft,
} from '@/types/interfaces/dashboard-automation-editor'
import { FloppyDisk, Warning } from '@phosphor-icons/react'
import { DASHBOARD_NAME_MAX, DASHBOARD_TEXT_MAX } from '@repo/api/constants/dashboard'
import {
  DASHBOARD_AUTOMATION_AMOUNT_MAX,
  DASHBOARD_AUTOMATION_DAYS_MAX,
  DASHBOARD_AUTOMATION_REENTRIES,
  DASHBOARD_CAP_ACTIONS,
  DASHBOARD_CAP_EMAILS_MAX,
  DASHBOARD_CAP_SCOPES,
  DASHBOARD_DURATION_UNITS,
} from '@repo/api/constants/dashboard-automations'
import { valuesOf } from '@repo/api/constants/sets'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { Button } from '@repo/ui/components/button'
import { Input } from '@repo/ui/components/input'
import { Notice } from '@repo/ui/components/notice'
import { SearchSelect } from '@repo/ui/components/search-select'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { Switch } from '@repo/ui/components/switch'
import { SELECT_ANY_TEXT } from '@repo/ui/constants/select'
import { toast } from '@repo/ui/lib/toast'
import { useMutation } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { DASHBOARD_AUTOMATION_DESCRIPTION_PLACEHOLDER, DASHBOARD_AUTOMATION_NAME_PLACEHOLDER, DASHBOARD_CAP_EMAILS_PLACEHOLDER, DASHBOARD_CAP_WITHIN_PLACEHOLDER, DASHBOARD_REENTRY_DAYS_PLACEHOLDER } from '@/constants/dashboard-placeholders'

export function DashboardAutomationSettings({ automation }: DashboardAutomationSettingsProps) {
  const editorReentryOptions = useMemo(() => DASHBOARD_EDITOR_REENTRY_OPTIONS(), [])
  const editorUnitOptions = useMemo(() => DASHBOARD_EDITOR_UNIT_OPTIONS(), [])
  const editorCapScopeOptions = useMemo(() => DASHBOARD_EDITOR_CAP_SCOPE_OPTIONS(), [])
  const editorCapActionOptions = useMemo(() => DASHBOARD_EDITOR_CAP_ACTION_OPTIONS(), [])
  const api = useDashboard()
  const store = useDashboardAutomationStore(automation.id)
  const zones = useMemo(
    () => (typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : []),
    [],
  )
  const [edited, setEdited] = useState<DashboardEditorSettingsDraft | null>(null)
  const saved = editorSettingsDraft(automation)
  const draft = edited ?? saved
  const changed = JSON.stringify(draft) !== JSON.stringify(saved)
  const problem = editorSettingsProblem(draft)
  const set = (change: Partial<DashboardEditorSettingsDraft>) => setEdited({ ...draft, ...change })
  const save = useMutation(
    api.automations.update.mutationOptions({
      onSuccess: (answer) => {
        store(answer)
        setEdited(null)
        toast.success(DASHBOARD_EDITOR_SETTINGS_SAVED_TITLE(), {
          description: DASHBOARD_EDITOR_SETTINGS_SAVED_DETAIL(),
        })
      },
      onError: dashboardFailed(DASHBOARD_EDITOR_SETTINGS_FAILED_TITLE()),
    }),
  )
  const blocked = !changed || problem !== null || save.isPending

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (blocked) return
        save.mutate({
          id: automation.id,
          name: draft.name.trim(),
          description: draft.description.trim(),
          settings: editorSettingsOf(draft),
        })
      }}
    >
      {changed && problem ? (
        <Notice tone="bad" icon={Warning} className="mb-4">
          {problem}
        </Notice>
      ) : null}
      <SettingsSection
        title={DASHBOARD_EDITOR_SETTINGS_ABOUT()}
        action={
          <Button type="submit" size="sm" data-demo="save-automation" disabled={blocked}>
            <FloppyDisk />
            {DASHBOARD_EDITOR_SETTINGS_SAVE()}
          </Button>
        }
      >
        <SettingsRow
          label={DASHBOARD_EDITOR_SETTINGS_NAME()}
          hint={DASHBOARD_EDITOR_SETTINGS_NAME_HINT()}
        >
          <Input
            placeholder={DASHBOARD_AUTOMATION_NAME_PLACEHOLDER()}
            value={draft.name}
            maxLength={DASHBOARD_NAME_MAX}
            aria-label={DASHBOARD_EDITOR_SETTINGS_NAME()}
            autoComplete="off"
            className="max-w-sm"
            onChange={(event) => set({ name: event.target.value })}
          />
        </SettingsRow>
        <SettingsRow
          label={DASHBOARD_EDITOR_SETTINGS_DESCRIPTION()}
          hint={DASHBOARD_EDITOR_SETTINGS_DESCRIPTION_HINT()}
        >
          <Input
            placeholder={DASHBOARD_AUTOMATION_DESCRIPTION_PLACEHOLDER()}
            value={draft.description}
            maxLength={DASHBOARD_TEXT_MAX}
            aria-label={DASHBOARD_EDITOR_SETTINGS_DESCRIPTION()}
            autoComplete="off"
            onChange={(event) => set({ description: event.target.value })}
          />
        </SettingsRow>
      </SettingsSection>
      <SettingsSection
        title={DASHBOARD_EDITOR_SETTINGS_ENTRY()}
        description={DASHBOARD_EDITOR_SETTINGS_ENTRY_HINT()}
      >
        <SettingsRow
          label={DASHBOARD_EDITOR_SETTINGS_ZONE()}
          hint={DASHBOARD_EDITOR_SETTINGS_ZONE_HINT()}
        >
          <SearchSelect
            value={draft.timezone}
            options={editorZoneOptions(zones, draft.timezone)}
            placeholder={DASHBOARD_EDITOR_SETTINGS_ZONE_PLACEHOLDER()}
            ariaLabel={DASHBOARD_EDITOR_SETTINGS_ZONE()}
            custom={zones.length === 0 ? SELECT_ANY_TEXT : undefined}
            className="max-w-sm"
            onChange={(timezone) => set({ timezone })}
          />
        </SettingsRow>
        <SettingsRow
          label={DASHBOARD_EDITOR_SETTINGS_OWN_ZONE()}
          hint={DASHBOARD_EDITOR_SETTINGS_OWN_ZONE_HINT()}
          action={
            <Switch
              checked={draft.zoneOwn}
              aria-label={DASHBOARD_EDITOR_SETTINGS_OWN_ZONE()}
              onCheckedChange={(zoneOwn) =>
                set({
                  zoneOwn,
                  zoneProperty: draft.zoneProperty.trim() || DASHBOARD_EDITOR_ZONE_PROPERTY,
                })
              }
            />
          }
        />
        {draft.zoneOwn ? (
          <SettingsRow label={DASHBOARD_EDITOR_SETTINGS_ZONE_PROPERTY()}>
            <Input
              value={draft.zoneProperty}
              placeholder={DASHBOARD_EDITOR_SETTINGS_ZONE_PROPERTY_PLACEHOLDER}
              aria-label={DASHBOARD_EDITOR_SETTINGS_ZONE_PROPERTY()}
              autoComplete="off"
              spellCheck={false}
              className="max-w-sm"
              onChange={(event) => set({ zoneProperty: editorKeyName(event.target.value) })}
            />
          </SettingsRow>
        ) : null}
        <SettingsRow
          label={DASHBOARD_EDITOR_SETTINGS_REENTRY()}
          hint={DASHBOARD_EDITOR_SETTINGS_REENTRY_HINT()}
        >
          <div className="max-w-sm">
            <DashboardAutomationOptionSelect
              label={DASHBOARD_EDITOR_SETTINGS_REENTRY()}
              value={draft.reentry}
              options={editorReentryOptions}
              onChange={(next) => {
                const reentry = valuesOf(DASHBOARD_AUTOMATION_REENTRIES).find(
                  (value) => value === next,
                )
                if (reentry) set({ reentry })
              }}
            />
          </div>
        </SettingsRow>
        {draft.reentry === DASHBOARD_AUTOMATION_REENTRIES.AFTER_EXIT ? (
          <SettingsRow
            label={DASHBOARD_EDITOR_SETTINGS_REENTRY_DAYS()}
            hint={DASHBOARD_EDITOR_SETTINGS_REENTRY_DAYS_HINT()}
          >
            <Input
              placeholder={DASHBOARD_REENTRY_DAYS_PLACEHOLDER()}
              type="number"
              inputMode="numeric"
              min={0}
              max={DASHBOARD_AUTOMATION_DAYS_MAX}
              value={draft.reentryAfterDays}
              aria-label={DASHBOARD_EDITOR_SETTINGS_REENTRY_DAYS()}
              className="max-w-32"
              onChange={(event) => set({ reentryAfterDays: event.target.value })}
            />
          </SettingsRow>
        ) : null}
      </SettingsSection>
      <SettingsSection title={DASHBOARD_EDITOR_SETTINGS_WINDOW()}>
        <SettingsRow
          label={DASHBOARD_EDITOR_SETTINGS_WINDOW_SWITCH()}
          hint={DASHBOARD_EDITOR_SETTINGS_WINDOW_HINT()}
          action={
            <Switch
              checked={draft.windowOn}
              aria-label={DASHBOARD_EDITOR_SETTINGS_WINDOW_SWITCH()}
              onCheckedChange={(windowOn) => set({ windowOn })}
            />
          }
        />
        {draft.windowOn ? (
          <>
            <SettingsRow label={DASHBOARD_EDITOR_SETTINGS_WINDOW_DAYS()}>
              <DashboardAutomationWeekdays
                label={DASHBOARD_EDITOR_SETTINGS_WINDOW_DAYS()}
                value={draft.windowDays}
                onChange={(windowDays) => set({ windowDays })}
              />
            </SettingsRow>
            <SettingsRow label={DASHBOARD_EDITOR_SETTINGS_HOURS()}>
              <div className="flex max-w-sm items-center gap-2">
                <Input
                  type="time"
                  value={draft.windowFrom}
                  aria-label={DASHBOARD_EDITOR_SETTINGS_WINDOW_FROM()}
                  onChange={(event) => set({ windowFrom: editorClock(event.target.value) ?? '' })}
                />
                <Input
                  type="time"
                  value={draft.windowTo}
                  aria-label={DASHBOARD_EDITOR_SETTINGS_WINDOW_TO()}
                  onChange={(event) => set({ windowTo: editorClock(event.target.value) ?? '' })}
                />
              </div>
            </SettingsRow>
          </>
        ) : null}
      </SettingsSection>
      <SettingsSection title={DASHBOARD_EDITOR_SETTINGS_CAP()}>
        <SettingsRow
          label={DASHBOARD_EDITOR_SETTINGS_CAP_SWITCH()}
          hint={DASHBOARD_EDITOR_SETTINGS_CAP_HINT()}
          action={
            <Switch
              checked={draft.capOn}
              aria-label={DASHBOARD_EDITOR_SETTINGS_CAP_SWITCH()}
              onCheckedChange={(capOn) => set({ capOn })}
            />
          }
        />
        {draft.capOn ? (
          <>
            <SettingsRow label={DASHBOARD_EDITOR_SETTINGS_CAP_EMAILS()}>
              <div className="flex max-w-md flex-wrap items-center gap-2">
                <Input
                  placeholder={DASHBOARD_CAP_EMAILS_PLACEHOLDER()}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={DASHBOARD_CAP_EMAILS_MAX}
                  value={draft.capEmails}
                  aria-label={DASHBOARD_EDITOR_SETTINGS_CAP_EMAILS_LABEL()}
                  className="w-20"
                  onChange={(event) => set({ capEmails: event.target.value })}
                />
                <span className="text-muted-foreground text-sm">
                  {DASHBOARD_EDITOR_SETTINGS_CAP_EMAILS_WORD()}
                </span>
                <Input
                  placeholder={DASHBOARD_CAP_WITHIN_PLACEHOLDER()}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={DASHBOARD_AUTOMATION_AMOUNT_MAX}
                  value={draft.capWithin}
                  aria-label={DASHBOARD_EDITOR_SETTINGS_CAP_WITHIN_LABEL()}
                  className="w-20"
                  onChange={(event) => set({ capWithin: event.target.value })}
                />
                <div className="w-36">
                  <DashboardAutomationOptionSelect
                    label={DASHBOARD_EDITOR_SETTINGS_CAP_UNIT_LABEL()}
                    value={draft.capUnit}
                    options={editorUnitOptions}
                    onChange={(next) => {
                      const capUnit = valuesOf(DASHBOARD_DURATION_UNITS).find(
                        (value) => value === next,
                      )
                      if (capUnit) set({ capUnit })
                    }}
                  />
                </div>
              </div>
            </SettingsRow>
            <SettingsRow label={DASHBOARD_EDITOR_SETTINGS_CAP_SCOPE()}>
              <div className="max-w-sm">
                <DashboardAutomationOptionSelect
                  label={DASHBOARD_EDITOR_SETTINGS_CAP_SCOPE()}
                  value={draft.capScope}
                  options={editorCapScopeOptions}
                  onChange={(next) => {
                    const capScope = valuesOf(DASHBOARD_CAP_SCOPES).find(
                      (value) => value === next,
                    )
                    if (capScope) set({ capScope })
                  }}
                />
              </div>
            </SettingsRow>
            <SettingsRow label={DASHBOARD_EDITOR_SETTINGS_CAP_ACTION()}>
              <div className="max-w-sm">
                <DashboardAutomationOptionSelect
                  label={DASHBOARD_EDITOR_SETTINGS_CAP_ACTION()}
                  value={draft.capAction}
                  options={editorCapActionOptions}
                  onChange={(next) => {
                    const capAction = valuesOf(DASHBOARD_CAP_ACTIONS).find(
                      (value) => value === next,
                    )
                    if (capAction) set({ capAction })
                  }}
                />
              </div>
            </SettingsRow>
          </>
        ) : null}
      </SettingsSection>
      <SettingsSection title={DASHBOARD_EDITOR_SETTINGS_LEAVING()} className="mb-0">
        <SettingsRow
          label={DASHBOARD_EDITOR_SETTINGS_EXIT()}
          hint={DASHBOARD_EDITOR_SETTINGS_EXIT_HINT()}
        >
          <Input
            value={draft.exitOn}
            placeholder={DASHBOARD_EDITOR_SETTINGS_EXIT_PLACEHOLDER()}
            aria-label={DASHBOARD_EDITOR_SETTINGS_EXIT()}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => set({ exitOn: event.target.value })}
          />
        </SettingsRow>
        <SettingsRow
          label={DASHBOARD_EDITOR_SETTINGS_UNSUBSCRIBES()}
          hint={DASHBOARD_EDITOR_SETTINGS_UNSUBSCRIBES_HINT()}
          action={
            <Switch
              checked={draft.respectUnsubscribes}
              aria-label={DASHBOARD_EDITOR_SETTINGS_UNSUBSCRIBES()}
              onCheckedChange={(respectUnsubscribes) => set({ respectUnsubscribes })}
            />
          }
        />
      </SettingsSection>
    </form>
  )
}
