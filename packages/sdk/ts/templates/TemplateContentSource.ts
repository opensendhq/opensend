import type { TemplateStyle } from '@/ts/templates/TemplateStyle'

export type TemplateContentSource = {
    starter?: string
    style?: TemplateStyle
    fromTemplateId?: string
    expectedVersion?: number
    expectedUpdatedAt?: string
}