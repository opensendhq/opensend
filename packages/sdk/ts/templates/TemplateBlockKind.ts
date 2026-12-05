import type { TEMPLATE_BLOCK_KINDS } from '@/data/constants/Templates'

export type TemplateBlockKind = (typeof TEMPLATE_BLOCK_KINDS)[keyof typeof TEMPLATE_BLOCK_KINDS]