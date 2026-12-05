import type { TemplateFontFormat } from '@/ts/templates/TemplateFontFormat'
import type { TemplateFontStyle } from '@/ts/templates/TemplateFontStyle'

export type TemplateFont = {
    fontFamily: string
    fallbackFontFamily: string
    webFont?: { url: string, format: TemplateFontFormat }
    fontWeight?: string | number
    fontStyle?: TemplateFontStyle
}