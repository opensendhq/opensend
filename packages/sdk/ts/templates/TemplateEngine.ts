import type { TEMPLATE_ENGINES } from '@/data/constants/Templates'

export type TemplateEngine = (typeof TEMPLATE_ENGINES)[keyof typeof TEMPLATE_ENGINES]