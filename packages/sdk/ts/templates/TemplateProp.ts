import type { TemplateValueKind } from '@/ts/templates/TemplateValueKind'

export type TemplateProp = {
    key: string
    label?: string
    kind: TemplateValueKind
    required: boolean
    default: string | null
}