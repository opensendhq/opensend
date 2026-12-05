import type { SegmentField } from '@/ts/segments/SegmentField'
import type { SegmentOperator } from '@/ts/segments/SegmentOperator'

export type SegmentCondition = {
    field: SegmentField
    operator: SegmentOperator
    value?: string
    days?: number
    audienceId?: string
    event?: string
    key?: string
}