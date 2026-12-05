import type { TaskMailFilterInput } from '@/ts/tasks/TaskMailFilterInput'
import type { TaskScheduleInput } from '@/ts/tasks/TaskScheduleInput'
import type { TaskTriggerKind } from '@/ts/tasks/TaskTriggerKind'

export type TaskTriggerInput = {
    kind: TaskTriggerKind
    schedule?: TaskScheduleInput | null
    mail?: TaskMailFilterInput | null
}