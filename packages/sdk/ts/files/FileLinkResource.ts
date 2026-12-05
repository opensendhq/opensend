export type FileLinkResource = {
    object: 'file_link'
    id: string
    fileId: string | null
    filename: string
    mimeType: string
    sizeBytes: number
    host: string | null
    url: string
    published: boolean
    downloads: number
    lastDownloadAt: string | null
    revokedAt: string | null
    createdAt: string
}