import type { UseUnitInputActionsOptions } from '#ui/types/interfaces/ui'
import { formatLength, nudgeStep, readLengthText } from '#ui/lib/css-values'
import { UNITLESS_UNIT_KEY } from '#ui/constants/ui'
import { useScrub } from '#ui/hooks/use-scrub'
import type { KeyboardEvent } from 'react'

export function useUnitInputActions({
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
}: UseUnitInputActionsOptions) {
  const writeAmount = (amount: number) => onChange(formatLength(clamp(amount), unit))

  const scrub = useScrub({
    start: () => parsed?.amount ?? 0,
    onScrub: (amount) => {
      setDraft(null)
      writeAmount(amount)
    },
    step,
  })

  const type = (next: string) => {
    setDraft(next)
    const reading = readLengthText(next, rules)
    if (reading.ok) onChange(reading.value)
  }

  const choose = (key: string) => {
    const next = key === UNITLESS_UNIT_KEY ? '' : key
    setDraft(null)
    if (keywords?.includes(next)) {
      setPicked(null)
      onChange(next)
      return
    }
    setPicked(next)
    if (parsed) onChange(formatLength(clamp(parsed.amount), next))
    else if (keyword) onChange(undefined)
  }

  const onBlur = () => {
    markBlurred()
    if (!problem) setDraft(null)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setDraft(null)
      return
    }
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
    event.preventDefault()
    const direction = event.key === 'ArrowUp' ? 1 : -1
    setDraft(null)
    writeAmount((parsed?.amount ?? 0) + direction * step * nudgeStep(event))
  }

  return { scrub, type, choose, onBlur, onKeyDown }
}
