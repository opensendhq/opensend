import type { TemplateAnalyticsOptions } from '@/ts/templates/TemplateAnalyticsOptions'

export type TemplateSendListOptions = TemplateAnalyticsOptions & {
    page?: number
    pageSize?: number
    search?: string
    source?: string
    version?: number
    opened?: boolean
    clicked?: boolean
    tracked?: boolean
}