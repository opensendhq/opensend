export type BroadcastTemplateInput = {
    id: string
    version?: number
    props?: Record<string, unknown>
    slots?: Record<string, unknown>
}