import type { TaskTriggerKinds } from '@/data/constants/Tasks'

export type TaskTriggerKind = TaskTriggerKinds[keyof TaskTriggerKinds]