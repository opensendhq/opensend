export interface ChatSorts {
    NEWEST: 'newest'
    OLDEST: 'oldest'
    TITLE: 'title'
}

export const CHAT_SORTS: ChatSorts = {
    NEWEST: 'newest',
    OLDEST: 'oldest',
    TITLE: 'title'
}

export interface ChatMessageOrders {
    ASC: 'asc'
    DESC: 'desc'
}

export const CHAT_MESSAGE_ORDERS: ChatMessageOrders = {
    ASC: 'asc',
    DESC: 'desc'
}

export interface ChatMessageRoles {
    USER: 'user'
    ASSISTANT: 'assistant'
}

export const CHAT_MESSAGE_ROLES: ChatMessageRoles = {
    USER: 'user',
    ASSISTANT: 'assistant'
}

export interface ChatMessagePartTypes {
    TEXT: 'text'
    TOOL_CALL: 'tool_call'
    FILE: 'file'
}

export const CHAT_MESSAGE_PART_TYPES: ChatMessagePartTypes = {
    TEXT: 'text',
    TOOL_CALL: 'tool_call',
    FILE: 'file'
}

export interface ChatToolCallStatuses {
    PENDING_APPROVAL: 'pending_approval'
    DONE: 'done'
    DENIED: 'denied'
    INTERRUPTED: 'interrupted'
}

export const CHAT_TOOL_CALL_STATUSES: ChatToolCallStatuses = {
    PENDING_APPROVAL: 'pending_approval',
    DONE: 'done',
    DENIED: 'denied',
    INTERRUPTED: 'interrupted'
}

export interface ChatTurnStatuses {
    COMPLETED: 'completed'
    AWAITING_APPROVAL: 'awaiting_approval'
    STOPPED: 'stopped'
    FAILED: 'failed'
}

export const CHAT_TURN_STATUSES: ChatTurnStatuses = {
    COMPLETED: 'completed',
    AWAITING_APPROVAL: 'awaiting_approval',
    STOPPED: 'stopped',
    FAILED: 'failed'
}

export interface ChatStopStatuses {
    STOPPED: 'stopped'
    IDLE: 'idle'
}

export const CHAT_STOP_STATUSES: ChatStopStatuses = {
    STOPPED: 'stopped',
    IDLE: 'idle'
}

export interface ChatStopReasons {
    STOP_REQUESTED: 'stop_requested'
    SUPERSEDED: 'superseded'
    TIME_LIMIT: 'time_limit'
}

export const CHAT_STOP_REASONS: ChatStopReasons = {
    STOP_REQUESTED: 'stop_requested',
    SUPERSEDED: 'superseded',
    TIME_LIMIT: 'time_limit'
}

export const CHAT_TURN_TIMEOUT_MS: number = 300_000