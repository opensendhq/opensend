import type { TodoStatus } from '@/ts/calendar/TodoStatus'

export type TodoCreate = {
    title: string
    calendarId?: string
    notes?: string | null
    status?: TodoStatus
    start?: Date | string | null
    due?: Date | string | null
    timezone?: string | null
    priority?: number
    percentComplete?: number | null
    categories?: Array<string>
    parentId?: string | null
    recurrence?: string | null
}