import type { TaskPauseReasons } from '@/data/constants/Tasks'

export type TaskPauseReason = TaskPauseReasons[keyof TaskPauseReasons]