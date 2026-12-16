export type InlineAttachmentInput = {
    filename: string
    content: string | Uint8Array | ArrayBuffer
    contentType?: string
}

export type StoredAttachmentInput = {
    fileId: string
}

export type InlineEmailAttachmentInput = InlineAttachmentInput & {
    contentId?: string
}

export type StoredEmailAttachmentInput = StoredAttachmentInput & {
    contentId?: string
}

export type UrlAttachmentInput = {
    url: string
    filename?: string
    contentType?: string
    contentId?: string
}

export type AttachmentInput = InlineEmailAttachmentInput | StoredEmailAttachmentInput | UrlAttachmentInput