import { RANGE_PHRASES } from '#ui/constants/lib'
import type { RangeKey } from '#ui/types/types/lib'

export const localOffsetMinutes = (now: Date = new Date()) => -now.getTimezoneOffset()

export const windowPhrase = (range: RangeKey): string => RANGE_PHRASES()[range]
