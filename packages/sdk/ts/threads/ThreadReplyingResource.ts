export type ThreadReplyingResource = {
    object: 'thread_replying'
    threadId: string
    replying: boolean
    expiresAt: string | null
}