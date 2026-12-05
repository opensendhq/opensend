import type { LABEL_COLOR_KINDS } from '@/data/constants/Labels'

export type LabelColorKind = (typeof LABEL_COLOR_KINDS)[keyof typeof LABEL_COLOR_KINDS]