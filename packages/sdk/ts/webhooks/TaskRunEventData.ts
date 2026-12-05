import type { TaskRunError } from '@/ts/tasks/TaskRunError'
import type { TaskRunStatus } from '@/ts/tasks/TaskRunStatus'
import type { TaskTriggerKind } from '@/ts/tasks/TaskTriggerKind'

export type TaskRunEventData = {
    runId: string
    taskId: string | null
    taskName: string | null
    trigger: TaskTriggerKind
    threadId: string | null
    status: TaskRunStatus
    steps: number
    actions: number
    error: TaskRunError | null
    createdAt: string
    finishedAt: string
}