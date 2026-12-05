import type { ThreadNoteColor } from '@/ts/threads/ThreadNoteColor'

export type ThreadNoteResource = {
    object: 'note'
    id: string
    threadId: string
    content: string
    color: ThreadNoteColor
    pinned: boolean
    order: number
    createdAt: string
    updatedAt: string
}