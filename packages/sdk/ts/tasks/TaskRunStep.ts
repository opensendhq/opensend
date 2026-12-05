import type { TaskRunStepCall } from '@/ts/tasks/TaskRunStepCall'
import type { TaskRunStepRole } from '@/ts/tasks/TaskRunStepRole'

export type TaskRunStep = {
    role: TaskRunStepRole
    text: string
    at: string | null
    calls: Array<TaskRunStepCall>
}