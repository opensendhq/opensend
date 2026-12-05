import type { TemplateResource } from '@/ts/templates/TemplateResource'
import type { TemplateVersionResource } from '@/ts/templates/TemplateVersionResource'

export type TemplateDetailResource = TemplateResource & {
    latest: TemplateVersionResource
}