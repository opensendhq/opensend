import type { TemplatePreviewWarningCode } from '@/ts/templates/TemplatePreviewWarningCode'

export type TemplateRenderResource = {
    object: 'template_render'
    subject: string
    html: string
    text: string
    warnings: Array<{ code: TemplatePreviewWarningCode | (string & {}), key: string }>
}