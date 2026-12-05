import type { ListOptions } from '@/ts/core/ListOptions'
import type { TodoState } from '@/ts/calendar/TodoState'

export type TodoListOptions = ListOptions & {
    calendarIds?: Array<string>
    state?: TodoState
    dueBefore?: Date | string
    dueAfter?: Date | string
}