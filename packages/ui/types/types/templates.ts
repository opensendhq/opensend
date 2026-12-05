import type { FIELD_VALUE_KINDS } from '#ui/constants/template-validation'

export type FieldValueKind = (typeof FIELD_VALUE_KINDS)[keyof typeof FIELD_VALUE_KINDS]
