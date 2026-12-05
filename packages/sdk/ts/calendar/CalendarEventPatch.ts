import type { CalendarEventCreate } from '@/ts/calendar/CalendarEventCreate'
import type { CalendarScopeOptions } from '@/ts/calendar/CalendarScopeOptions'

export type CalendarEventPatch = Partial<CalendarEventCreate> & CalendarScopeOptions