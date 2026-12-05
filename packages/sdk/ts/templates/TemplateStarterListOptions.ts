import type { RequestScope } from '@/ts/core/RequestScope'
import type { TemplateCategory } from '@/ts/templates/TemplateCategory'

export type TemplateStarterListOptions = RequestScope & {
    category?: TemplateCategory
}