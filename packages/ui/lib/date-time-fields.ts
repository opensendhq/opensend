import { parse } from 'date-fns'

export const loadCalendar = () => import('#ui/components/calendar')

export const preloadCalendar = () => void loadCalendar().catch(() => undefined)

export const parseDay = (value: string | undefined): Date | undefined => {
  if (!value) return undefined
  const parsed = parse(value, 'yyyy-MM-dd', new Date())
  return Number.isNaN(parsed.getTime()) ? undefined : parsed
}
