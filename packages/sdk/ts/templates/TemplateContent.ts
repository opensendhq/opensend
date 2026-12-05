import type { TemplateDocument } from '@/ts/templates/TemplateDocument'
import type { TemplateEngine } from '@/ts/templates/TemplateEngine'
import type { TemplateProp } from '@/ts/templates/TemplateProp'
import type { TemplateSlot } from '@/ts/templates/TemplateSlot'

export type TemplateContent = {
    engine?: TemplateEngine
    subject?: string
    document?: TemplateDocument
    html?: string
    slots?: Array<Partial<TemplateSlot> & { key: string }>
    props?: Array<Partial<TemplateProp> & { key: string }>
}