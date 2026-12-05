import type { TaskCadence } from '@/ts/tasks/TaskCadence'

export type TaskScheduleInput = {
    cadence: TaskCadence
    everyHours?: number
    hour?: number
    minute?: number
    weekdays?: Array<number>
    monthDay?: number
    timezone?: string
}