import type { TemplateContent } from '@/ts/templates/TemplateContent'

export type TemplateRenderInput = TemplateContent & {
    mark?: boolean
    values?: {
        props?: Record<string, unknown>
        slots?: Record<string, unknown>
    }
}