import type { LabelTestMatch } from '@/ts/labels/LabelTestMatch'

export type LabelTestResource = {
    object: 'label_test'
    labelId: string
    examined: number
    matched: Array<LabelTestMatch>
}