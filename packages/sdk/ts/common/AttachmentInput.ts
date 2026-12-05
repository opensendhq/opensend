export type InlineAttachmentInput = {
    filename: string
    content: string | Uint8Array | ArrayBuffer
    contentType?: string
}

export type StoredAttachmentInput = {
    fileId: string
}

export type UrlAttachmentInput = {
    url: string
    filename?: string
    contentType?: string
}

export type AttachmentInput = InlineAttachmentInput | StoredAttachmentInput | UrlAttachmentInput