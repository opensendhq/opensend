import type { LabelColorInput } from '@/ts/labels/LabelColorInput'

export type LabelInput = {
    name: string
    color?: LabelColorInput
    aiInstructions?: string | null
    aiEnabled?: boolean
}