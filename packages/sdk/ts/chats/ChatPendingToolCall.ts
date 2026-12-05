export type ChatPendingToolCall = {
    toolCallId: string
    toolName: string
    args: unknown
}