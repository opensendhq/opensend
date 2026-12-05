import type { TEMPLATE_CATEGORIES } from '@/data/constants/Templates'

export type TemplateCategory = (typeof TEMPLATE_CATEGORIES)[keyof typeof TEMPLATE_CATEGORIES]