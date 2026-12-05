import type { TEMPLATE_FONT_FORMATS } from '@/data/constants/Templates'

export type TemplateFontFormat = (typeof TEMPLATE_FONT_FORMATS)[keyof typeof TEMPLATE_FONT_FORMATS]