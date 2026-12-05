import type { ThreadSummaryState } from '@/ts/threads/ThreadSummaryState'

export type ThreadAiSummaryResource = {
    object: 'thread_summary'
    threadId: string
    state: ThreadSummaryState
    summary: string | null
}