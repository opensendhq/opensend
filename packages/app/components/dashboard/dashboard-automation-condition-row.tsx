import { DashboardAutomationEventInput } from '@/components/dashboard/dashboard-automation-event-input'
import { DashboardAutomationOptionSelect } from '@/components/dashboard/dashboard-automation-option-select'
import {
  DASHBOARD_EDITOR_CONDITION_AUDIENCE_LABEL,
  DASHBOARD_EDITOR_CONDITION_CLASS,
  DASHBOARD_EDITOR_CONDITION_DAYS_LABEL,
  DASHBOARD_EDITOR_CONDITION_EVENT_LABEL,
  DASHBOARD_EDITOR_CONDITION_FIELD_LABEL,
  DASHBOARD_EDITOR_CONDITION_KIND_LABEL,
  DASHBOARD_EDITOR_CONDITION_LABELS,
  DASHBOARD_EDITOR_CONDITION_NOT,
  DASHBOARD_EDITOR_CONDITION_OPERATOR_LABEL,
  DASHBOARD_EDITOR_CONDITION_REMOVE,
  DASHBOARD_EDITOR_CONDITION_STATUS_LABEL,
  DASHBOARD_EDITOR_CONDITION_STEP_LABEL,
  DASHBOARD_EDITOR_CONDITION_VALUE_LABEL,
  DASHBOARD_EDITOR_CONTACT_FIELD_OPTIONS,
  DASHBOARD_EDITOR_EMAIL_STATUS_OPTIONS,
  DASHBOARD_EDITOR_EVENT_CONDITIONS,
  DASHBOARD_EDITOR_OPERATOR_OPTIONS,
  DASHBOARD_EDITOR_SOURCES,
} from '@/constants/dashboard-automation-editor'
import {
  DASHBOARD_EDITOR_AUDIENCE_PLACEHOLDER,
  DASHBOARD_EDITOR_DAYS_PLACEHOLDER,
  DASHBOARD_EDITOR_FIELD_PICK,
  DASHBOARD_EDITOR_FIELD_PLACEHOLDER,
  DASHBOARD_EDITOR_NOT_LABEL,
  DASHBOARD_EDITOR_STEP_PLACEHOLDER,
  DASHBOARD_EDITOR_VALUE_PLACEHOLDER,
} from '@/constants/dashboard-automation-editor-copy'
import {
  editorConditionOf,
  editorNeedsValue,
  editorNumber,
  editorPatched,
} from '@/lib/dashboard-automation-editor'
import { editorNumberText, editorTextOf } from '@/lib/dashboard-automation-editor-values'
import type { DashboardAutomationConditionRowProps } from '@/types/interfaces/dashboard-automation-editor'
import type { DashboardEditorValues } from '@/types/types/dashboard-automation-editor'
import { X } from '@phosphor-icons/react'
import { DASHBOARD_NAME_MAX, DASHBOARD_TEXT_MAX } from '@repo/api/constants/dashboard'
import {
  DASHBOARD_AUTOMATION_DAYS_MAX,
  DASHBOARD_CONDITION_KINDS,
  DASHBOARD_FIELD_CONDITIONS,
} from '@repo/api/constants/dashboard-automations'
import { Button } from '@repo/ui/components/button'
import { Hint } from '@repo/ui/components/hint'
import { Input } from '@repo/ui/components/input'
import { SearchSelect } from '@repo/ui/components/search-select'
import { Toggle } from '@repo/ui/components/toggle'
import { SELECT_ANY_TEXT } from '@repo/ui/constants/select'
import { useMemo } from 'react'

export function DashboardAutomationConditionRow({
  condition,
  scope,
  options,
  onChange,
  onRemove,
  children,
}: DashboardAutomationConditionRowProps) {
  const editorOperatorOptions = useMemo(() => DASHBOARD_EDITOR_OPERATOR_OPTIONS(), [])
  const editorEmailStatusOptions = useMemo(() => DASHBOARD_EDITOR_EMAIL_STATUS_OPTIONS(), [])
  const kind = condition.kind
  const kinds = scope.includes(kind) ? scope : [kind, ...scope]
  const patch = (change: DashboardEditorValues) => onChange(editorPatched(condition, change))

  return (
    <div className={DASHBOARD_EDITOR_CONDITION_CLASS}>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <DashboardAutomationOptionSelect
            label={DASHBOARD_EDITOR_CONDITION_KIND_LABEL()}
            value={kind}
            options={kinds.map((each) => ({
              value: each,
              label: DASHBOARD_EDITOR_CONDITION_LABELS[each]?.(),
              description: '',
            }))}
            onChange={(next) => {
              const picked = kinds.find((each) => each === next)
              if (picked && picked !== kind) onChange(editorConditionOf(picked))
            }}
          />
        </div>
        <Hint label={DASHBOARD_EDITOR_CONDITION_NOT()}>
          <Toggle
            variant="outline"
            size="sm"
            pressed={condition.not === true}
            aria-label={DASHBOARD_EDITOR_CONDITION_NOT()}
            onPressedChange={(on) => patch({ not: on ? true : undefined })}
          >
            {DASHBOARD_EDITOR_NOT_LABEL()}
          </Toggle>
        </Hint>
        <Hint label={DASHBOARD_EDITOR_CONDITION_REMOVE()}>
          <Button
            type="button"
            variant="ghost"
            size="iconCompact"
            aria-label={DASHBOARD_EDITOR_CONDITION_REMOVE()}
            onClick={onRemove}
          >
            <X />
          </Button>
        </Hint>
      </div>
      {children}
      {DASHBOARD_EDITOR_EVENT_CONDITIONS.includes(kind) ? (
        <DashboardAutomationEventInput
          label={DASHBOARD_EDITOR_CONDITION_EVENT_LABEL()}
          value={editorTextOf(condition.event)}
          options={options[DASHBOARD_EDITOR_SOURCES.EVENTS]}
          onChange={(event) => patch({ event: event || undefined })}
        />
      ) : null}
      {DASHBOARD_FIELD_CONDITIONS.includes(kind) ? (
        <>
          {kind === DASHBOARD_CONDITION_KINDS.CONTACT ? (
            <SearchSelect
              ariaLabel={DASHBOARD_EDITOR_CONDITION_FIELD_LABEL()}
              value={editorTextOf(condition.field)}
              options={DASHBOARD_EDITOR_CONTACT_FIELD_OPTIONS}
              placeholder={DASHBOARD_EDITOR_FIELD_PICK()}
              custom={SELECT_ANY_TEXT}
              className="w-full min-w-0"
              onChange={(field) => patch({ field: field || undefined })}
            />
          ) : (
            <Input
              aria-label={DASHBOARD_EDITOR_CONDITION_FIELD_LABEL()}
              value={editorTextOf(condition.field)}
              maxLength={DASHBOARD_NAME_MAX}
              placeholder={DASHBOARD_EDITOR_FIELD_PLACEHOLDER()}
              autoComplete="off"
              spellCheck={false}
              onChange={(event) =>
                patch({ field: event.target.value.trim() ? event.target.value : undefined })
              }
            />
          )}
          <div className="grid grid-cols-2 gap-2">
            <DashboardAutomationOptionSelect
              label={DASHBOARD_EDITOR_CONDITION_OPERATOR_LABEL()}
              value={editorTextOf(condition.operator)}
              options={editorOperatorOptions}
              onChange={(next) => {
                const changed = editorPatched(condition, { operator: next || undefined })
                onChange(
                  editorNeedsValue(changed) ? changed : editorPatched(changed, { value: undefined }),
                )
              }}
            />
            {editorNeedsValue(condition) ? (
              <Input
                aria-label={DASHBOARD_EDITOR_CONDITION_VALUE_LABEL()}
                value={condition.value === undefined ? '' : String(condition.value)}
                maxLength={DASHBOARD_TEXT_MAX}
                placeholder={DASHBOARD_EDITOR_VALUE_PLACEHOLDER()}
                autoComplete="off"
                onChange={(event) =>
                  patch({ value: event.target.value === '' ? undefined : event.target.value })
                }
              />
            ) : null}
          </div>
        </>
      ) : null}
      {kind === DASHBOARD_CONDITION_KINDS.EMAIL ? (
        <div className="grid grid-cols-2 gap-2">
          <DashboardAutomationOptionSelect
            label={DASHBOARD_EDITOR_CONDITION_STEP_LABEL()}
            value={editorTextOf(condition.step)}
            options={options[DASHBOARD_EDITOR_SOURCES.EMAIL_STEPS]}
            placeholder={DASHBOARD_EDITOR_STEP_PLACEHOLDER()}
            onChange={(next) => patch({ step: next || undefined })}
          />
          <DashboardAutomationOptionSelect
            label={DASHBOARD_EDITOR_CONDITION_STATUS_LABEL()}
            value={editorTextOf(condition.status)}
            options={editorEmailStatusOptions}
            onChange={(next) => patch({ status: next || undefined })}
          />
        </div>
      ) : null}
      {kind === DASHBOARD_CONDITION_KINDS.EVENT ? (
        <Input
          type="number"
          inputMode="numeric"
          aria-label={DASHBOARD_EDITOR_CONDITION_DAYS_LABEL()}
          min={1}
          max={DASHBOARD_AUTOMATION_DAYS_MAX}
          value={editorNumberText(condition.withinDays)}
          placeholder={DASHBOARD_EDITOR_DAYS_PLACEHOLDER()}
          onChange={(event) =>
            patch({ withinDays: editorNumber(event.target.value, 1, DASHBOARD_AUTOMATION_DAYS_MAX) })
          }
        />
      ) : null}
      {kind === DASHBOARD_CONDITION_KINDS.AUDIENCE ? (
        <DashboardAutomationOptionSelect
          label={DASHBOARD_EDITOR_CONDITION_AUDIENCE_LABEL()}
          value={editorTextOf(condition.audienceId)}
          options={options[DASHBOARD_EDITOR_SOURCES.AUDIENCES]}
          placeholder={DASHBOARD_EDITOR_AUDIENCE_PLACEHOLDER()}
          onChange={(next) => patch({ audienceId: next || undefined })}
        />
      ) : null}
    </div>
  )
}
