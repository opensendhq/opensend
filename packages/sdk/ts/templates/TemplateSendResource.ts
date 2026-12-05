export type TemplateSendResource = {
    object: 'template_send'
    id: string
    version: number
    source: string
    subject: string
    createdAt: string
    recipients: Array<string>
    matched: boolean
    opens: boolean
    clicks: boolean
    openCount: number
    clickCount: number
}