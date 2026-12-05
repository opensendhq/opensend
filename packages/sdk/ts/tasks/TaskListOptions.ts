import type { ListOptions } from '@/ts/core/ListOptions'
import type { TaskStatus } from '@/ts/tasks/TaskStatus'

export type TaskListOptions = ListOptions & {
    status?: TaskStatus
    chatId?: string
}