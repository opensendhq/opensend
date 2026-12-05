import type { TemplateContent } from '@/ts/templates/TemplateContent'
import type { TemplateStyle } from '@/ts/templates/TemplateStyle'

export type TemplateCreate = TemplateContent & {
    name: string
    slug?: string
    description?: string | null
    publish?: boolean
    starter?: string
    style?: TemplateStyle
}