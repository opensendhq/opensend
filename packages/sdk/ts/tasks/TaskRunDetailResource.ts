import type { TaskApprovalResource } from '@/ts/tasks/TaskApprovalResource'
import type { TaskRunResource } from '@/ts/tasks/TaskRunResource'
import type { TaskRunStep } from '@/ts/tasks/TaskRunStep'

export type TaskRunDetailResource = TaskRunResource & {
    transcript: Array<TaskRunStep>
    approvals: Array<TaskApprovalResource>
}