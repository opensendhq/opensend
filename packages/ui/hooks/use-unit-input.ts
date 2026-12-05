import { useUnitInputActions } from '#ui/hooks/use-unit-input-actions'
import { lengthValueProblem } from '#ui/lib/template-validation'
import type { UseUnitInputOptions } from '#ui/types/types/ui'
import { useFieldDraft } from '#ui/hooks/use-field-draft'
import { unitInputReading } from '#ui/lib/unit-input'
import { UNIT_STEPS } from '#ui/constants/ui'
import { useId, useState } from 'react'

export function useUnitInput({ value, onChange, units, keywords, min }: UseUnitInputOptions) {
  const [picked, setPicked] = useState<string | null>(null)

  const { keyword, parsed, unit, shown } = unitInputReading(value, units, keywords, picked)
  const step = UNIT_STEPS[unit] ?? 1
  const clamp = (amount: number) => (min === undefined ? amount : Math.max(min, amount))

  const { draft, setDraft, text, pending, markFocused, markBlurred } = useFieldDraft(shown)
  const rules = { units, keywords, min, defaultUnit: unit }
  const problem = draft === null ? null : lengthValueProblem(draft, rules)
  const generated = useId()
  const errorId = `${generated}-error`

  const actions = useUnitInputActions({
    onChange,
    keywords,
    unit,
    step,
    parsed,
    keyword,
    clamp,
    rules,
    problem,
    setDraft,
    setPicked,
    markBlurred,
  })

  const options = [...units, ...(keywords ?? [])]

  return { keyword, unit, problem, errorId, text, pending, markFocused, options, ...actions }
}
