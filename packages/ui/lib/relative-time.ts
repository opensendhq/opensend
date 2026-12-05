import { RELATIVE_TIME_STEPS } from '#ui/constants/lib'
import { getLocale } from '@repo/messages/paraglide/runtime'

export const relativeTimeOf = (value: Date | string) => {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const seconds = (date.getTime() - Date.now()) / 1000
  const step =
    RELATIVE_TIME_STEPS.find((candidate) => Math.abs(seconds) >= candidate.seconds) ??
    RELATIVE_TIME_STEPS.at(-1)
  if (!step) return ''
  return new Intl.RelativeTimeFormat(getLocale(), { numeric: 'auto' }).format(
    Math.round(seconds / step.seconds),
    step.unit,
  )
}
