import type { SegmentSampleContact } from '@/ts/segments/SegmentSampleContact'

export type SegmentPreviewResource = {
    object: 'segment_preview'
    audienceIds: Array<string>
    contacts: number
    sample: Array<SegmentSampleContact>
}