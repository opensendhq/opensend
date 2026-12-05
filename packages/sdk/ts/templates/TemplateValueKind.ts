import type { TEMPLATE_VALUE_KINDS } from '@/data/constants/Templates'

export type TemplateValueKind = (typeof TEMPLATE_VALUE_KINDS)[keyof typeof TEMPLATE_VALUE_KINDS]