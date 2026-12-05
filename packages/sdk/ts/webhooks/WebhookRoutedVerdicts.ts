export type WebhookRoutedVerdicts = {
    spf: string | null
    dkim: string | null
    dmarc: string | null
    spam: string | null
    virus: string | null
    arc: string | null
}