import type { DraftAttachmentInput } from '@/ts/drafts/DraftAttachmentInput'

export type DraftInput = {
    to?: Array<string>
    cc?: Array<string>
    bcc?: Array<string>
    subject?: string
    html?: string
    text?: string
    from?: string
    threadId?: string
    attachments?: Array<DraftAttachmentInput>
}