import { DashboardDesignInspectorRow } from '@/components/dashboard/dashboard-design-inspector-row'
import { DashboardDesignVariableMenu } from '@/components/dashboard/dashboard-design-variable-menu'
import {
  DASHBOARD_DESIGN_FIELD_CONTROLS,
  DASHBOARD_DESIGN_FIELD_RULES,
  DASHBOARD_DESIGN_INSPECTOR_INPUT_CLASS,
  DASHBOARD_DESIGN_INSPECTOR_LABEL_CLASS,
  DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS,
  DASHBOARD_DESIGN_INSPECTOR_SELECT_CLASS,
  DASHBOARD_DESIGN_UNSET,
  DASHBOARD_DESIGN_VARIABLE_USE,
} from '@/constants/dashboard-design-panels-inspector'
import { designAddressProblem, designSlotOf } from '@/lib/dashboard-design-inspector'
import type { DashboardDesignInspectorFieldProps } from '@/types/interfaces/dashboard-design-panels'
import { DASHBOARD_DESIGN_URL_MAX } from '@repo/api/constants/dashboard-design'
import { Input } from '@repo/ui/components/input'
import { RequiredMark } from '@repo/ui/components/required-mark'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'
import { Switch } from '@repo/ui/components/switch'
import { FIELD_ERROR_COMPACT_CLASS } from '@repo/ui/constants/ui'
import { useFieldDraft } from '@repo/ui/hooks/use-field-draft'
import { fieldValueBlocked, fieldValueProblem } from '@repo/ui/lib/template-validation'
import { useId } from 'react'

export function DashboardDesignInspectorField({
  name,
  field,
  value,
  variables,
  onChange,
}: DashboardDesignInspectorFieldProps) {
  const generated = useId()
  const id = `${generated}-${name}`
  const errorId = `${id}-error`
  const rule = DASHBOARD_DESIGN_FIELD_RULES[name]
  const current = typeof value === 'string' || typeof value === 'number' ? String(value) : ''
  const { text, pending, setDraft, markFocused, markBlurred } = useFieldDraft(current)

  if (field.control === DASHBOARD_DESIGN_FIELD_CONTROLS.SWITCH) {
    return (
      <label htmlFor={id} className="flex items-center justify-between gap-3">
        <span className={DASHBOARD_DESIGN_INSPECTOR_LABEL_CLASS}>{field.label}</span>
        <Switch
          id={id}
          checked={value === true}
          onCheckedChange={(next) => onChange(next ? true : undefined)}
        />
      </label>
    )
  }

  if (field.control === DASHBOARD_DESIGN_FIELD_CONTROLS.SELECT) {
    return (
      <DashboardDesignInspectorRow label={field.label}>
        <Select
          value={typeof value === 'string' && value ? value : DASHBOARD_DESIGN_UNSET}
          onValueChange={(next) => onChange(next === DASHBOARD_DESIGN_UNSET ? undefined : next)}
        >
          <SelectTrigger
            size="sm"
            aria-label={field.label}
            className={DASHBOARD_DESIGN_INSPECTOR_SELECT_CLASS}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(field.options ?? []).map((option) => (
              <SelectItem
                key={option.value || DASHBOARD_DESIGN_UNSET}
                value={option.value || DASHBOARD_DESIGN_UNSET}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </DashboardDesignInspectorRow>
    )
  }

  const problem = field.address
    ? designAddressProblem(text)
    : rule
      ? fieldValueProblem(rule, text)
      : null

  const type = (next: string) => {
    setDraft(next)
    if (field.address) {
      if (!designAddressProblem(next)) onChange(next.trim())
      return
    }
    if (rule && fieldValueBlocked(rule, next)) return
    onChange(next === '' ? undefined : next)
  }

  const input = (
    <Input
      id={id}
      data-native-undo={pending ? '' : undefined}
      value={text}
      placeholder={field.placeholder}
      maxLength={field.address ? DASHBOARD_DESIGN_URL_MAX : rule?.max}
      aria-label={field.wide ? undefined : field.label}
      aria-invalid={problem !== null || undefined}
      aria-describedby={problem ? errorId : undefined}
      spellCheck={field.address ? false : undefined}
      autoComplete="off"
      onChange={(event) => type(event.target.value)}
      onFocus={markFocused}
      onBlur={markBlurred}
      className={DASHBOARD_DESIGN_INSPECTOR_INPUT_CLASS}
    />
  )

  const notes = (
    <>
      {problem ? (
        <span id={errorId} className={FIELD_ERROR_COMPACT_CLASS}>
          {problem}
        </span>
      ) : null}
      {field.hint && !problem ? (
        <span className={DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS}>{field.hint}</span>
      ) : null}
    </>
  )

  if (!field.wide) {
    return (
      <DashboardDesignInspectorRow label={field.label}>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {input}
          {notes}
        </div>
      </DashboardDesignInspectorRow>
    )
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex min-h-6 items-center justify-between gap-2">
        <label htmlFor={id} className={DASHBOARD_DESIGN_INSPECTOR_LABEL_CLASS}>
          {field.label}
          {field.address ? <RequiredMark /> : null}
        </label>
        {field.address ? (
          <DashboardDesignVariableMenu
            variables={variables}
            label={DASHBOARD_DESIGN_VARIABLE_USE}
            onPick={(variable) => type(designSlotOf(variable))}
          />
        ) : null}
      </div>
      {input}
      {notes}
    </div>
  )
}
