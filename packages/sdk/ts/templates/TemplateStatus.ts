import type { TEMPLATE_STATUSES } from '@/data/constants/Templates'

export type TemplateStatus = (typeof TEMPLATE_STATUSES)[keyof typeof TEMPLATE_STATUSES]