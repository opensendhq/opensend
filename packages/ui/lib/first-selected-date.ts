import type { CalendarRangeSelection } from '#ui/types/interfaces/ui'

export const firstSelectedDate = (selected: unknown): Date | undefined => {
  if (!selected) return undefined
  if (selected instanceof Date) return selected
  if (Array.isArray(selected)) {
    return (selected as unknown[]).find((entry): entry is Date => entry instanceof Date)
  }
  if (typeof selected === 'object') {
    const from = (selected as CalendarRangeSelection).from
    if (from instanceof Date) return from
  }
  return undefined
}
