import type { TemplateContent } from '@/ts/templates/TemplateContent'

import type { TEMPLATE_STATUSES } from '@/data/constants/Templates'

export type TemplatePatch = TemplateContent & {
    name?: string
    slug?: string
    description?: string | null
    status?: typeof TEMPLATE_STATUSES.ACTIVE | typeof TEMPLATE_STATUSES.ARCHIVED
    expectedVersion?: number
    expectedUpdatedAt?: string
}