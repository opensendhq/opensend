import type { TaskAutonomy } from '@/ts/tasks/TaskAutonomy'
import type { TaskModel } from '@/ts/tasks/TaskModel'
import type { TaskNotifyMode } from '@/ts/tasks/TaskNotifyMode'
import type { TaskToolkit } from '@/ts/tasks/TaskToolkit'
import type { TaskTriggerInput } from '@/ts/tasks/TaskTriggerInput'

export type TaskCreate = {
    name: string
    instruction: string
    trigger: TaskTriggerInput
    autonomy?: TaskAutonomy
    toolkits?: Array<TaskToolkit>
    model?: TaskModel
    notify?: TaskNotifyMode
    maxRunsPerDay?: number
    maxSteps?: number
    paused?: boolean
}