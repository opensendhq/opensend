import type { SegmentDefinitionInput } from '@/ts/segments/SegmentDefinitionInput'

export type SegmentPatch = {
    name?: string
    description?: string | null
    definition?: SegmentDefinitionInput
}