import {
  DASHBOARD_DESIGN_CLASS_HINT,
  DASHBOARD_DESIGN_CLASS_LABEL,
  DASHBOARD_DESIGN_CLASS_PLACEHOLDER,
} from '@/constants/dashboard-design-devices'
import {
  DASHBOARD_DESIGN_INSPECTOR_INPUT_CLASS,
  DASHBOARD_DESIGN_INSPECTOR_LABEL_CLASS,
  DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS,
} from '@/constants/dashboard-design-panels-inspector'
import { designClassProblem, designClassTidy } from '@/lib/dashboard-design-devices'
import type { DashboardDesignClassFieldProps } from '@/types/interfaces/dashboard-design-panels'
import { Input } from '@repo/ui/components/input'
import { FIELD_ERROR_COMPACT_CLASS } from '@repo/ui/constants/ui'
import { useFieldDraft } from '@repo/ui/hooks/use-field-draft'
import { useId } from 'react'

export function DashboardDesignClassField({ value, onChange }: DashboardDesignClassFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  const { text, pending, setDraft, markFocused, markBlurred } = useFieldDraft(value ?? '')
  const problem = designClassProblem(text)

  const type = (next: string) => {
    setDraft(next)
    if (!designClassProblem(next)) onChange(designClassTidy(next) || undefined)
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className={DASHBOARD_DESIGN_INSPECTOR_LABEL_CLASS}>
        {DASHBOARD_DESIGN_CLASS_LABEL}
      </label>
      <Input
        id={id}
        data-native-undo={pending ? '' : undefined}
        value={text}
        placeholder={DASHBOARD_DESIGN_CLASS_PLACEHOLDER}
        aria-invalid={problem !== null || undefined}
        aria-describedby={problem ? errorId : undefined}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="off"
        onChange={(event) => type(event.target.value)}
        onFocus={markFocused}
        onBlur={() => {
          markBlurred()
          if (!problem) setDraft(null)
        }}
        className={`${DASHBOARD_DESIGN_INSPECTOR_INPUT_CLASS} font-mono`}
      />
      {problem ? (
        <span id={errorId} className={FIELD_ERROR_COMPACT_CLASS}>
          {problem}
        </span>
      ) : (
        <span className={DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS}>{DASHBOARD_DESIGN_CLASS_HINT}</span>
      )}
    </div>
  )
}
