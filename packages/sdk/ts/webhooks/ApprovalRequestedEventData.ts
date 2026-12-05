export type ApprovalRequestedEventData = {
    approvalId: string
    runId: string
    taskId: string | null
    taskName: string | null
    tool: string
    expiresAt: string
    requestedAt: string
}