import type { TemplateValueKind } from '@/ts/templates/TemplateValueKind'

export type TemplateSlot = {
    key: string
    label?: string
    kind: TemplateValueKind
    default: string
}