import type { TEMPLATE_FONT_STYLES } from '@/data/constants/Templates'

export type TemplateFontStyle = (typeof TEMPLATE_FONT_STYLES)[keyof typeof TEMPLATE_FONT_STYLES]