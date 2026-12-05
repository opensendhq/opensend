import type { ListOptions } from '@/ts/core/ListOptions'
import type { TaskApprovalStatus } from '@/ts/tasks/TaskApprovalStatus'

export type TaskApprovalListOptions = ListOptions & {
    status?: TaskApprovalStatus
    runId?: string
    taskId?: string
}