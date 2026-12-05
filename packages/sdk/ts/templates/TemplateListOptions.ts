import type { ListOptions } from '@/ts/core/ListOptions'
import type { TemplateSort } from '@/ts/templates/TemplateSort'
import type { TemplateStatus } from '@/ts/templates/TemplateStatus'

export type TemplateListOptions = ListOptions & {
    status?: TemplateStatus
    search?: string
    sort?: TemplateSort
}