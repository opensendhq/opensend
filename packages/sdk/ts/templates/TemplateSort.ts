import type { TEMPLATE_SORTS } from '@/data/constants/Templates'

export type TemplateSort = (typeof TEMPLATE_SORTS)[keyof typeof TEMPLATE_SORTS]