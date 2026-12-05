import type { TaskAutonomy } from '@/ts/tasks/TaskAutonomy'
import type { TaskModel } from '@/ts/tasks/TaskModel'
import type { TaskNotifyMode } from '@/ts/tasks/TaskNotifyMode'
import type { TaskPauseReason } from '@/ts/tasks/TaskPauseReason'
import type { TaskRunStatus } from '@/ts/tasks/TaskRunStatus'
import type { TaskStatus } from '@/ts/tasks/TaskStatus'
import type { TaskToolkit } from '@/ts/tasks/TaskToolkit'
import type { TaskTrigger } from '@/ts/tasks/TaskTrigger'

export type TaskResource = {
    object: 'task'
    id: string
    name: string
    instruction: string
    status: TaskStatus
    pausedReason: TaskPauseReason | null
    trigger: TaskTrigger
    autonomy: TaskAutonomy
    toolkits: Array<TaskToolkit>
    model: TaskModel
    notify: TaskNotifyMode
    maxRunsPerDay: number
    maxSteps: number
    nextRunAt: string | null
    heldUntil: string | null
    lastRunAt: string | null
    lastRunStatus: TaskRunStatus | null
    runCount: number
    pendingApprovals: number
    chatId: string | null
    createdAt: string
    updatedAt: string
}