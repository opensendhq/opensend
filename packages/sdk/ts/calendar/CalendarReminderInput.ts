import type { CalendarReminderAction } from '@/ts/calendar/CalendarReminderAction'

export type CalendarReminderInput = {
    minutesBefore: number
    action?: CalendarReminderAction
}