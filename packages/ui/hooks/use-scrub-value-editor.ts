import type { UseScrubValueEditorOptions } from '#ui/types/types/ui'
import { formatLength, nudgeStep, parseLength, readLengthText } from '#ui/lib/css-values'
import { lengthValueProblem } from '#ui/lib/template-validation'
import type { ChangeEvent, FocusEvent, KeyboardEvent } from 'react'
import { UNIT_STEPS } from '#ui/constants/ui'

export function useScrubValueEditor({
  editing,
  setEditing,
  setProblem,
  setFocused,
  cancelledRef,
  rules,
  unit,
  min,
  onChange,
}: UseScrubValueEditorOptions) {
  const onFocus = (event: FocusEvent<HTMLInputElement>) => {
    setFocused(true)
    event.currentTarget.select()
  }

  const onInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    setProblem(null)
    setEditing(event.target.value)
  }

  const onBlur = () => {
    setFocused(false)
    const text = editing
    if (cancelledRef.current) {
      cancelledRef.current = false
      setProblem(null)
      setEditing(null)
      return
    }
    const found = lengthValueProblem(text, rules)
    if (found) {
      setProblem(found)
      return
    }
    setProblem(null)
    setEditing(null)
    const reading = readLengthText(text, rules)
    if (reading.ok) onChange(reading.value)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      event.currentTarget.blur()
      return
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      cancelledRef.current = true
      event.currentTarget.blur()
      return
    }
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
    event.preventDefault()
    const current = parseLength(editing)
    const editUnit = current?.unit || unit
    const amount =
      (current?.amount ?? 0) +
      (event.key === 'ArrowUp' ? 1 : -1) * (UNIT_STEPS[editUnit] ?? 1) * nudgeStep(event)
    const next = formatLength(min === undefined ? amount : Math.max(min, amount), editUnit)
    setProblem(null)
    setEditing(next)
    onChange(next)
  }

  return { onFocus, onInputChange, onBlur, onKeyDown }
}
