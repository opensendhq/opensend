import type { DraftAttachmentResource } from '@/ts/drafts/DraftAttachmentResource'

export type DraftResource = {
    object: 'draft'
    id: string
    to: Array<string>
    cc: Array<string>
    bcc: Array<string>
    subject: string
    html: string
    threadId: string | null
    forwardOf: string | null
    from: string | null
    attachments: Array<DraftAttachmentResource>
}