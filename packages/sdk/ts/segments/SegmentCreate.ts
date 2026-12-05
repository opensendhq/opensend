import type { SegmentDefinitionInput } from '@/ts/segments/SegmentDefinitionInput'

export type SegmentCreate = {
    name: string
    description?: string | null
    definition: SegmentDefinitionInput
}