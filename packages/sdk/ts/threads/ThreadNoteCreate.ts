import type { ThreadNoteColor } from '@/ts/threads/ThreadNoteColor'

export type ThreadNoteCreate = {
    content: string
    color?: ThreadNoteColor
    pinned?: boolean
}