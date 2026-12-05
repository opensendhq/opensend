import type { DraftInput } from '@/ts'

import { AttachmentToWire } from '@/resources/emails/ToWire'

export const DraftToWire = <Draft extends DraftInput>(body: Draft) => ({
    ...body,
    attachments: body.attachments?.map(AttachmentToWire)
})