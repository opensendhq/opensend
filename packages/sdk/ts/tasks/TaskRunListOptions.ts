import type { ListOptions } from '@/ts/core/ListOptions'
import type { TaskRunStatus } from '@/ts/tasks/TaskRunStatus'

export type TaskRunListOptions = ListOptions & {
    taskId?: string
    status?: TaskRunStatus
}