import type { TEMPLATE_VERSION_STATES } from '@/data/constants/Templates'

export type TemplateVersionState = (typeof TEMPLATE_VERSION_STATES)[keyof typeof TEMPLATE_VERSION_STATES]