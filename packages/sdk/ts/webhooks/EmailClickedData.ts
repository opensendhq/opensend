import type { EmailOpenedData } from '@/ts/webhooks/EmailOpenedData'

export type EmailClickedData = Omit<EmailOpenedData, 'openCount' | 'openedAt'> & {
    linkId: string
    url: string
    label: string | null
    clickCount: number
    clickedAt: string
}