import type { TemplateEngine } from '@/ts/templates/TemplateEngine'
import type { TemplateProp } from '@/ts/templates/TemplateProp'
import type { TemplateSlot } from '@/ts/templates/TemplateSlot'

export type SharedTemplate = {
    subject: string
    engine: TemplateEngine
    slots: Array<TemplateSlot>
    props: Array<TemplateProp>
    html: string
    text: string
    unfilled: Array<string>
}