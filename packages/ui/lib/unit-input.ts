import { UNITLESS_UNIT_KEY, UNITLESS_LABEL } from '#ui/constants/ui'
import { parseLength, roundAmount } from '#ui/lib/css-values'

export const unitKey = (unit: string) => unit || UNITLESS_UNIT_KEY

export const unitLabel = (unit: string) => unit || UNITLESS_LABEL

export const unitInputReading = (
  value: string | number | undefined,
  units: readonly string[],
  keywords: readonly string[] | undefined,
  picked: string | null,
) => {
  const raw = value === undefined ? undefined : String(value).trim().toLowerCase()
  const keyword = raw && keywords?.includes(raw) ? raw : null
  const parsed = keyword ? null : parseLength(value)
  const fallbackUnit = picked ?? units[0] ?? ''
  const unit =
    parsed && (parsed.unit !== '' || units.includes('')) ? parsed.unit : fallbackUnit
  const shown = keyword ?? (parsed ? String(roundAmount(parsed.amount)) : (raw ?? ''))
  return { keyword, parsed, unit, shown }
}
