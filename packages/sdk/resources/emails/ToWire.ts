import type { AttachmentInput, EmailSend, EmailSendRaw, EmailUpdate, RawMessage, RecipientInput, TemplateSend } from '@/ts'

import ToBase64 from '@/helpers/ToBase64'

const Many = (value: RecipientInput | Array<RecipientInput> | undefined): Array<RecipientInput> | undefined => {
    if (value === undefined) return undefined

    return Array.isArray(value) ? value : [value]
}

const Instant = (value: Date | string | undefined): string | undefined =>
    value instanceof Date ? value.toISOString() : value

const Attachment = (attachment: AttachmentInput) => {
    if ('fileId' in attachment) return { fileId: attachment.fileId }
    if ('url' in attachment) {
        return {
            url: attachment.url,
            ...(attachment.filename === undefined ? {} : { filename: attachment.filename }),
            ...(attachment.contentType === undefined ? {} : { contentType: attachment.contentType })
        }
    }

    return {
        filename: attachment.filename,
        content: typeof attachment.content === 'string' ? attachment.content : ToBase64(attachment.content),
        ...(attachment.contentType === undefined ? {} : { contentType: attachment.contentType })
    }
}

export const EmailToWire = (body: EmailSend) => ({
    ...body,
    to: Many(body.to),
    cc: Many(body.cc),
    bcc: Many(body.bcc),
    attachments: body.attachments?.map(Attachment),
    scheduledAt: Instant(body.scheduledAt),
    followUpAt: Instant(body.followUpAt)
})

const RawBase64 = async (raw: RawMessage): Promise<string> => {
    if (typeof raw === 'string') return raw
    if (raw instanceof Blob) return ToBase64(await raw.arrayBuffer())

    return ToBase64(raw)
}

export const EmailRawToWire = async (body: EmailSendRaw) => ({
    ...body,
    raw: await RawBase64(body.raw),
    to: Many(body.to),
    cc: Many(body.cc),
    bcc: Many(body.bcc),
    scheduledAt: Instant(body.scheduledAt),
    followUpAt: Instant(body.followUpAt)
})

export const TemplateSendToWire = (body: TemplateSend) => ({
    ...body,
    to: Many(body.to),
    cc: Many(body.cc),
    bcc: Many(body.bcc),
    scheduledAt: Instant(body.scheduledAt)
})

export const EmailUpdateToWire = (patch: EmailUpdate) => ({
    ...patch,
    to: Many(patch.to),
    cc: Many(patch.cc),
    bcc: Many(patch.bcc),
    scheduledAt: Instant(patch.scheduledAt)
})

export const ToInstant = Instant

export const AttachmentToWire = Attachment