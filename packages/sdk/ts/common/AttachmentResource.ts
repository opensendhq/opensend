export type AttachmentResource = {
    object: 'attachment'
    attachmentId: string
    filename: string
    contentType: string
    size: number
    content: string | null
}