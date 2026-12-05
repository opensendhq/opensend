import type { TaskApprovalStatus } from '@/ts/tasks/TaskApprovalStatus'

export type TaskApprovalResource = {
    object: 'task_approval'
    id: string
    runId: string
    taskId: string | null
    taskName: string | null
    tool: string
    summary: string
    args: Record<string, unknown>
    status: TaskApprovalStatus
    createdAt: string
    expiresAt: string
    decidedAt: string | null
}