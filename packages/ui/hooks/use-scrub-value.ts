import { DEFAULT_LENGTH_UNIT, SPACING_UNITS, UNIT_STEPS } from '#ui/constants/ui'
import { formatLength, nudgeStep, parseLength, roundAmount } from '#ui/lib/css-values'
import type { UseScrubValueOptions } from '#ui/types/types/ui'
import type { NudgeModifiers } from '#ui/types/interfaces/lib'
import { useScrub } from '#ui/hooks/use-scrub'
import { useRef, useState } from 'react'

export function useScrubValue({ value, onChange, keywords, min }: UseScrubValueOptions) {
  const [editing, setEditing] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [seen, setSeen] = useState(value)
  const [focused, setFocused] = useState(false)
  const cancelledRef = useRef(false)

  if (seen !== value) {
    setSeen(value)
    if (!focused && editing !== null) {
      setEditing(null)
      setProblem(null)
    }
  }

  const keyword = value && keywords?.includes(value.toLowerCase()) ? value.toLowerCase() : null
  const parsed = keyword ? null : parseLength(value)
  const unit = parsed?.unit || DEFAULT_LENGTH_UNIT
  const step = UNIT_STEPS[unit] ?? 1
  const rules = { units: SPACING_UNITS, keywords, min, defaultUnit: DEFAULT_LENGTH_UNIT }

  const writeAmount = (amount: number) =>
    onChange(formatLength(min === undefined ? amount : Math.max(min, amount), unit))

  const nudge = (direction: number, event: NudgeModifiers) =>
    writeAmount((parsed?.amount ?? 0) + direction * step * nudgeStep(event))

  const edit = () => {
    setProblem(null)
    setEditing(value ?? '')
  }

  const scrub = useScrub({
    start: () => parsed?.amount ?? 0,
    onScrub: writeAmount,
    onTap: edit,
    step,
  })

  const display =
    keyword ??
    (parsed
      ? parsed.unit === DEFAULT_LENGTH_UNIT || parsed.unit === ''
        ? String(roundAmount(parsed.amount))
        : `${roundAmount(parsed.amount)}${parsed.unit}`
      : (value ?? '0'))

  return {
    editing,
    setEditing,
    problem,
    setProblem,
    setFocused,
    cancelledRef,
    unit,
    rules,
    nudge,
    edit,
    scrub,
    display,
  }
}
