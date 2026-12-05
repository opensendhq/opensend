import type { TemplateBlock } from '@/ts/templates/TemplateBlock'
import type { TemplateFont } from '@/ts/templates/TemplateFont'
import type { TemplateProp } from '@/ts/templates/TemplateProp'
import type { TemplateSlot } from '@/ts/templates/TemplateSlot'

export type TemplateDocument = {
    body: Array<TemplateBlock>
    preview?: string
    tailwind?: boolean
    fonts?: Array<TemplateFont>
    style?: Record<string, string | number>
    slots?: Array<TemplateSlot>
    props?: Array<TemplateProp>
    [setting: string]: unknown
}