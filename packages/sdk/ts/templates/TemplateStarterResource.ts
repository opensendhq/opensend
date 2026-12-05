import type { TemplateCategory } from '@/ts/templates/TemplateCategory'
import type { TemplateProp } from '@/ts/templates/TemplateProp'
import type { TemplateSlot } from '@/ts/templates/TemplateSlot'
import type { TemplateStyle } from '@/ts/templates/TemplateStyle'

export type TemplateStarterResource = {
    object: 'template_starter'
    slug: string
    name: string
    description: string
    category: TemplateCategory
    styles: Array<TemplateStyle>
    defaultStyle: TemplateStyle
    subject: string
    slots: Array<TemplateSlot>
    props: Array<TemplateProp>
}