import type { TemplateDetailResource } from '@/ts/templates/TemplateDetailResource'

export type TemplateRestoredResource = TemplateDetailResource & {
    restoredFrom: number
}