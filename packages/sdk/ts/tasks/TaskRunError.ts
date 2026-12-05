import type { TaskRunErrors } from '@/data/constants/Tasks'

export type TaskRunError = TaskRunErrors[keyof TaskRunErrors]