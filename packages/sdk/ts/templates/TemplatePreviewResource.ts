import type { TemplatePreviewWarningCode } from '@/ts/templates/TemplatePreviewWarningCode'

export type TemplatePreviewResource = {
    object: 'template_preview'
    templateId: string
    version: number
    subject: string
    html: string
    text: string
    warnings: Array<{ code: TemplatePreviewWarningCode | (string & {}), key: string }>
}