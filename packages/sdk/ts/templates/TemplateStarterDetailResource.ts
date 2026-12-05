import type { TemplateDocument } from '@/ts/templates/TemplateDocument'
import type { TemplateStarterResource } from '@/ts/templates/TemplateStarterResource'
import type { TemplateStyle } from '@/ts/templates/TemplateStyle'

export type TemplateStarterDetailResource = TemplateStarterResource & {
    style: TemplateStyle
    document: TemplateDocument
    preview: string
}