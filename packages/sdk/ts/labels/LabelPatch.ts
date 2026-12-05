import type { LabelColorInput } from '@/ts/labels/LabelColorInput'

export type LabelPatch = {
    name?: string
    color?: LabelColorInput | null
    aiInstructions?: string | null
    aiEnabled?: boolean
}