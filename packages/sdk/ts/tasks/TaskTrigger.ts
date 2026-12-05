import type { TaskMailFilter } from '@/ts/tasks/TaskMailFilter'
import type { TaskSchedule } from '@/ts/tasks/TaskSchedule'
import type { TaskTriggerKind } from '@/ts/tasks/TaskTriggerKind'

export type TaskTrigger = {
    kind: TaskTriggerKind
    schedule: TaskSchedule | null
    mail: TaskMailFilter | null
}