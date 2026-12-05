import type { SegmentDefinitionInput } from '@/ts/segments/SegmentDefinitionInput'

export type SegmentPreviewInput = {
    definition: SegmentDefinitionInput
    audienceIds?: Array<string>
}