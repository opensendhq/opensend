export interface EventStreamFields {
    EVENT: 'event'
    DATA: 'data'
    ID: 'id'
    RETRY: 'retry'
}

export const EVENT_STREAM_FIELDS: EventStreamFields = {
    EVENT: 'event',
    DATA: 'data',
    ID: 'id',
    RETRY: 'retry'
}

export interface EventStreamSyntax {
    DEFAULT_EVENT: string
    COLON: string
    SPACE: string
    NULL: string
    LINE_FEED: string
    CARRIAGE_RETURN: string
    MAX_BLOCK_CHARS: number
}

export const EVENT_STREAM_SYNTAX: EventStreamSyntax = {
    DEFAULT_EVENT: 'message',
    COLON: ':',
    SPACE: ' ',
    NULL: '\0',
    LINE_FEED: '\n',
    CARRIAGE_RETURN: '\r',
    MAX_BLOCK_CHARS: 1_048_576
}

export const EVENT_STREAM_RETRY_VALUE: RegExp = /^\d+$/

export const MEDIA_TYPE_PARAMETER_SEPARATOR: string = ';'