import type { LabelColorKind } from '@/ts/labels/LabelColorKind'

export type LabelColorResource = {
    object: 'label_color'
    kind: LabelColorKind
    name: string
    value: string
    solid: string
    from: string | null
    to: string | null
    textColor: string
}