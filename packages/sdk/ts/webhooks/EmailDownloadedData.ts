import type { EmailOpenedData } from '@/ts/webhooks/EmailOpenedData'

export type EmailDownloadedData = Omit<EmailOpenedData, 'recipient' | 'attributed' | 'openCount' | 'openedAt'> & {
    recipient: null
    attributed: false
    shareId: string
    fileId: string | null
    filename: string
    mimeType: string
    sizeBytes: number
    url: string
    downloadCount: number
    downloadedAt: string
}