import type { EmailCompositionFile } from '@/ts/emails/EmailCompositionFile'
import type { EmailCompositionSend } from '@/ts/emails/EmailCompositionSend'
import type { EmailCompositionTemplate } from '@/ts/emails/EmailCompositionTemplate'
import type { KnowledgeSourceRef } from '@/ts/knowledge/KnowledgeSourceRef'

export type EmailCompositionResource = {
    object: 'composition'
    body: string
    subject?: string
    send?: EmailCompositionSend
    template?: EmailCompositionTemplate
    attach?: Array<EmailCompositionFile>
    attachMissing?: Array<string>
    note?: string
    sources?: Array<KnowledgeSourceRef>
}