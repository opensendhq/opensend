import type { TemplateEngine } from '@/ts/templates/TemplateEngine'
import type { TemplateProp } from '@/ts/templates/TemplateProp'
import type { TemplateSlot } from '@/ts/templates/TemplateSlot'
import type { TemplateStatus } from '@/ts/templates/TemplateStatus'

export type TemplateResource = {
    object: 'template'
    id: string
    name: string
    slug: string
    description: string | null
    status: TemplateStatus
    publishedVersion: number | null
    latestVersion: number
    subject?: string
    engine?: TemplateEngine
    slots?: Array<TemplateSlot>
    props?: Array<TemplateProp>
    createdAt: string
    updatedAt: string
}