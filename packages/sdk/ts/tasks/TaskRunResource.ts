import type { TaskAutonomy } from '@/ts/tasks/TaskAutonomy'
import type { TaskModel } from '@/ts/tasks/TaskModel'
import type { TaskRunError } from '@/ts/tasks/TaskRunError'
import type { TaskRunStatus } from '@/ts/tasks/TaskRunStatus'
import type { TaskTriggerKind } from '@/ts/tasks/TaskTriggerKind'

export type TaskRunResource = {
    object: 'task_run'
    id: string
    taskId: string | null
    taskName: string | null
    trigger: TaskTriggerKind
    threadId: string | null
    status: TaskRunStatus
    instruction: string
    autonomy: TaskAutonomy
    model: TaskModel
    steps: number
    toolCalls: number
    actions: number
    result: string | null
    error: TaskRunError | null
    errorDetail: string | null
    pendingApprovals: number
    chatId: string | null
    createdAt: string
    updatedAt: string
    startedAt: string | null
    finishedAt: string | null
}