import type { LabelColor } from '@/ts/labels/LabelColor'

export type LabelResource = {
    object: 'label'
    id: string
    name: string
    type: string
    color: LabelColor | null
    threadCount: number
    aiInstructions: string | null
    aiEnabled: boolean
    createdAt: string | null
    updatedAt: string | null
}