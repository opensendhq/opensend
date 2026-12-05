import type { TemplateSendResource } from '@/ts/templates/TemplateSendResource'

export type TemplateSendsResource = {
    items: Array<TemplateSendResource>
    total: number
    page: number
    pageSize: number
}