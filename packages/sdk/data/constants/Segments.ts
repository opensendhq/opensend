export interface SegmentFields {
    EMAIL: 'email'
    NAME: 'name'
    SOURCE: 'source'
    CREATED: 'created'
    AUDIENCE: 'audience'
    OPENED: 'opened'
    CLICKED: 'clicked'
    ENGAGED: 'engaged'
    EVENT: 'event'
    ATTRIBUTE: 'attribute'
}

export const SEGMENT_FIELDS: SegmentFields = {
    EMAIL: 'email',
    NAME: 'name',
    SOURCE: 'source',
    CREATED: 'created',
    AUDIENCE: 'audience',
    OPENED: 'opened',
    CLICKED: 'clicked',
    ENGAGED: 'engaged',
    EVENT: 'event',
    ATTRIBUTE: 'attribute'
}

export interface SegmentOperators {
    IS: 'is'
    IS_NOT: 'is_not'
    CONTAINS: 'contains'
    NOT_CONTAINS: 'not_contains'
    ENDS_WITH: 'ends_with'
    IS_SET: 'is_set'
    IS_NOT_SET: 'is_not_set'
    WITHIN_DAYS: 'within_days'
    NOT_WITHIN_DAYS: 'not_within_days'
    IN: 'in'
    NOT_IN: 'not_in'
}

export const SEGMENT_OPERATORS: SegmentOperators = {
    IS: 'is',
    IS_NOT: 'is_not',
    CONTAINS: 'contains',
    NOT_CONTAINS: 'not_contains',
    ENDS_WITH: 'ends_with',
    IS_SET: 'is_set',
    IS_NOT_SET: 'is_not_set',
    WITHIN_DAYS: 'within_days',
    NOT_WITHIN_DAYS: 'not_within_days',
    IN: 'in',
    NOT_IN: 'not_in'
}

export interface SegmentMatches {
    ALL: 'all'
    ANY: 'any'
}

export const SEGMENT_MATCHES: SegmentMatches = {
    ALL: 'all',
    ANY: 'any'
}