import type { TodoStatus } from '@/ts/calendar/TodoStatus'

export type TodoResource = {
    object: 'todo'
    id: string
    calendarId: string
    uid: string
    title: string
    notes: string | null
    status: TodoStatus
    start: string | null
    due: string | null
    allDay: boolean
    timezone: string | null
    completedAt: string | null
    priority: number
    percentComplete: number | null
    categories: Array<string>
    parentId: string | null
    recurrence: string | null
    createdAt: string
    updatedAt: string
}