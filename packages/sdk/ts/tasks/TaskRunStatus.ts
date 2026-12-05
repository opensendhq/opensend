import type { TaskRunStatuses } from '@/data/constants/Tasks'

export type TaskRunStatus = TaskRunStatuses[keyof TaskRunStatuses]