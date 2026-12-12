import { DashboardAutomationBranches } from '@/components/dashboard/dashboard-automation-branches'
import { DashboardAutomationChoices } from '@/components/dashboard/dashboard-automation-choices'
import { DashboardAutomationConditions } from '@/components/dashboard/dashboard-automation-conditions'
import { DashboardAutomationContent } from '@/components/dashboard/dashboard-automation-content'
import { DashboardAutomationEventInput } from '@/components/dashboard/dashboard-automation-event-input'
import { DashboardAutomationFieldFrame } from '@/components/dashboard/dashboard-automation-field-frame'
import { DashboardAutomationLines } from '@/components/dashboard/dashboard-automation-lines'
import { DashboardAutomationOptionSelect } from '@/components/dashboard/dashboard-automation-option-select'
import { DashboardAutomationShares } from '@/components/dashboard/dashboard-automation-shares'
import { DashboardAutomationWeekdays } from '@/components/dashboard/dashboard-automation-weekdays'
import {
  DASHBOARD_EDITOR_FIELD_KINDS,
  DASHBOARD_EDITOR_SOURCES,
  DASHBOARD_EDITOR_TEXT_ROWS,
} from '@/constants/dashboard-automation-editor'
import { editorClock, editorKeyName, editorNumber } from '@/lib/dashboard-automation-editor'
import {
  editorBranchesOf,
  editorChoicesOf,
  editorConditionsOf,
  editorDaysOf,
  editorLinesOf,
  editorMatchOf,
  editorNumberText,
  editorTextOf,
} from '@/lib/dashboard-automation-editor-values'
import type { DashboardAutomationFieldProps } from '@/types/interfaces/dashboard-automation-editor'
import { DASHBOARD_PROPERTY_VALUE_MAX } from '@repo/api/constants/dashboard-automations'
import { Input } from '@repo/ui/components/input'
import { SwitchField } from '@repo/ui/components/switch-field'
import { Textarea } from '@repo/ui/components/textarea'
import { useId } from 'react'

export function DashboardAutomationField({
  field,
  values,
  lists,
  onPatch,
}: DashboardAutomationFieldProps) {
  const id = useId()
  const held = values[field.key]
  const kinds = DASHBOARD_EDITOR_FIELD_KINDS
  const set = (value: unknown) => onPatch({ [field.key]: value })

  if (field.kind === kinds.NOTE) {
    return <p className="text-muted-foreground text-support leading-5">{field.label}</p>
  }
  if (field.kind === kinds.CONTENT) {
    return <DashboardAutomationContent values={values} lists={lists} onPatch={onPatch} />
  }
  if (field.kind === kinds.SWITCH) {
    return (
      <SwitchField
        label={field.label}
        hint={field.hint}
        checked={held === true}
        onCheckedChange={(on) => set(on ? true : undefined)}
      />
    )
  }
  if (field.kind === kinds.SHARES) {
    return (
      <DashboardAutomationShares
        label={field.label}
        hint={field.hint}
        values={values}
        onPatch={onPatch}
      />
    )
  }
  if (field.kind === kinds.CHOICES) {
    return (
      <DashboardAutomationChoices
        label={field.label}
        hint={field.hint}
        choices={editorChoicesOf(held)}
        onChange={(choices) => set(choices.length > 0 ? choices : undefined)}
      />
    )
  }
  if (field.kind === kinds.BRANCHES) {
    return (
      <DashboardAutomationBranches
        label={field.label}
        hint={field.hint}
        branches={editorBranchesOf(held)}
        scope={field.scope ?? []}
        options={lists.options}
        onChange={(branches) => onPatch({ branches })}
      />
    )
  }
  if (field.kind === kinds.CONDITIONS) {
    return (
      <DashboardAutomationConditions
        label={field.label}
        hint={field.hint}
        conditions={editorConditionsOf(held)}
        match={editorMatchOf(values.match)}
        scope={field.scope ?? []}
        options={lists.options}
        onChange={(conditions, match) =>
          onPatch({
            conditions: conditions.length > 0 ? conditions : undefined,
            match: conditions.length > 1 ? match : undefined,
          })
        }
      />
    )
  }

  const control = () => {
    if (field.kind === kinds.WEEKDAYS) {
      return (
        <DashboardAutomationWeekdays
          label={field.label}
          value={editorDaysOf(held)}
          onChange={(days) => set(days.length > 0 ? days : undefined)}
        />
      )
    }
    if (field.kind === kinds.SELECT) {
      return (
        <DashboardAutomationOptionSelect
          id={id}
          label={field.label}
          value={editorTextOf(held)}
          options={field.options ?? (field.source ? lists.options[field.source] : [])}
          none={field.none}
          placeholder={field.placeholder}
          onChange={(next) => set(next || undefined)}
        />
      )
    }
    if (field.kind === kinds.EVENT) {
      return (
        <DashboardAutomationEventInput
          id={id}
          label={field.label}
          value={editorTextOf(held)}
          options={lists.options[field.source ?? DASHBOARD_EDITOR_SOURCES.EVENTS]}
          onChange={(next) => set(next || undefined)}
        />
      )
    }
    if (field.kind === kinds.PROPERTIES) {
      return (
        <DashboardAutomationLines
          id={id}
          label={field.label}
          value={editorLinesOf(held)}
          typed
          seeds={[]}
          limit={DASHBOARD_PROPERTY_VALUE_MAX}
          placeholder={field.placeholder}
          onChange={(next) => set(Object.keys(next).length > 0 ? next : undefined)}
        />
      )
    }
    if (field.kind === kinds.NUMBER) {
      return (
        <Input
          id={id}
          type="number"
          inputMode="numeric"
          min={field.min}
          max={field.max}
          value={editorNumberText(held)}
          placeholder={field.placeholder}
          onChange={(event) =>
            set(
              editorNumber(
                event.target.value,
                field.min ?? 0,
                field.max ?? Number.MAX_SAFE_INTEGER,
              ),
            )
          }
        />
      )
    }
    if (field.kind === kinds.LONG) {
      return (
        <Textarea
          id={id}
          value={editorTextOf(held)}
          maxLength={field.limit}
          rows={DASHBOARD_EDITOR_TEXT_ROWS}
          placeholder={field.placeholder}
          onChange={(event) => set(event.target.value === '' ? undefined : event.target.value)}
        />
      )
    }
    if (field.kind === kinds.TIME) {
      return (
        <Input
          id={id}
          type="time"
          value={editorTextOf(held)}
          onChange={(event) => set(editorClock(event.target.value))}
        />
      )
    }
    return (
      <Input
        id={id}
        value={editorTextOf(held)}
        maxLength={field.limit}
        placeholder={field.placeholder}
        autoComplete="off"
        spellCheck={field.kind === kinds.TEXT}
        onChange={(event) => {
          const typed =
            field.kind === kinds.KEY ? editorKeyName(event.target.value) : event.target.value
          set(typed === '' ? undefined : typed)
        }}
      />
    )
  }

  return (
    <DashboardAutomationFieldFrame
      label={field.label}
      hint={field.hint}
      htmlFor={field.kind === kinds.WEEKDAYS ? undefined : id}
      demo={field.demo}
    >
      {control()}
    </DashboardAutomationFieldFrame>
  )
}
