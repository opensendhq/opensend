import type { TEMPLATE_PREVIEW_WARNING_CODES } from '@/data/constants/Templates'

export type TemplatePreviewWarningCode = (typeof TEMPLATE_PREVIEW_WARNING_CODES)[keyof typeof TEMPLATE_PREVIEW_WARNING_CODES]