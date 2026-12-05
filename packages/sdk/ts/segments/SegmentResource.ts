import type { SegmentDefinition } from '@/ts/segments/SegmentDefinition'

export type SegmentResource = {
    object: 'segment'
    id: string
    name: string
    description: string | null
    definition: SegmentDefinition
    createdAt: string
    updatedAt: string
}