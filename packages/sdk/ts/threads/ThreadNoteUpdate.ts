import type { ThreadNoteColor } from '@/ts/threads/ThreadNoteColor'

export type ThreadNoteUpdate = {
    content?: string
    color?: ThreadNoteColor
    pinned?: boolean
}