import type { TaskAutonomy } from '@/ts/tasks/TaskAutonomy'
import type { TaskModel } from '@/ts/tasks/TaskModel'
import type { TaskToolkit } from '@/ts/tasks/TaskToolkit'

export type TaskRunStart = {
    instruction: string
    autonomy?: TaskAutonomy
    toolkits?: Array<TaskToolkit>
    model?: TaskModel
    maxSteps?: number
    threadId?: string
}