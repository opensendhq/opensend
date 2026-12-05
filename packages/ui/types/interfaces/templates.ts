import type { FieldValueKind } from '#ui/types/types/templates'

export interface FieldValueRule {
  kind: FieldValueKind
  max: number
  required?: boolean
}
