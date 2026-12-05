import type { TemplateFontFormat } from '@/ts/templates/TemplateFontFormat'

export type TemplateFontResource = {
    object: 'template_font'
    family: string
    fallback: string
    stack: string
    weight: string
    format: TemplateFontFormat
    url: string
}