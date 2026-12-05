import type { TemplateDocument } from '@/ts/templates/TemplateDocument'
import type { TemplateEngine } from '@/ts/templates/TemplateEngine'
import type { TemplateProp } from '@/ts/templates/TemplateProp'
import type { TemplateResource } from '@/ts/templates/TemplateResource'
import type { TemplateSlot } from '@/ts/templates/TemplateSlot'
import type { TemplateVersionState } from '@/ts/templates/TemplateVersionState'

export type TemplateVersionResource = {
    object: 'template_version'
    id: string
    templateId: string
    version: number
    state: TemplateVersionState
    engine: TemplateEngine
    subject: string
    slots: Array<TemplateSlot>
    props: Array<TemplateProp>
    document?: TemplateDocument | null
    html?: string | null
    publishedAt: string | null
    createdAt: string
    updatedAt: string
    template?: TemplateResource
}