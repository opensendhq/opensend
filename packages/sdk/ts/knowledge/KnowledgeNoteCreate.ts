export type KnowledgeNoteCreate = {
    scope?: string
    title: string
    body: string
    pinned?: boolean
    threadId?: string
}