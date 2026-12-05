import type { SegmentCondition } from '@/ts/segments/SegmentCondition'
import type { SegmentMatch } from '@/ts/segments/SegmentMatch'

export type SegmentDefinition = {
    match: SegmentMatch
    conditions: Array<SegmentCondition>
}