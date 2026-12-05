export type TaskRunStepCall = {
    id: string
    tool: string
    args: Record<string, unknown>
    done: boolean
    result: unknown
}