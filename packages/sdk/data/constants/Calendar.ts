export interface CalendarResponses {
    ACCEPTED: 'ACCEPTED'
    DECLINED: 'DECLINED'
    TENTATIVE: 'TENTATIVE'
}

export const CALENDAR_RESPONSES: CalendarResponses = {
    ACCEPTED: 'ACCEPTED',
    DECLINED: 'DECLINED',
    TENTATIVE: 'TENTATIVE'
}

export interface CalendarTransparencies {
    OPAQUE: 'OPAQUE'
    TRANSPARENT: 'TRANSPARENT'
}

export const CALENDAR_TRANSPARENCIES: CalendarTransparencies = {
    OPAQUE: 'OPAQUE',
    TRANSPARENT: 'TRANSPARENT'
}

export interface CalendarVisibilities {
    PUBLIC: 'PUBLIC'
    PRIVATE: 'PRIVATE'
    CONFIDENTIAL: 'CONFIDENTIAL'
}

export const CALENDAR_VISIBILITIES: CalendarVisibilities = {
    PUBLIC: 'PUBLIC',
    PRIVATE: 'PRIVATE',
    CONFIDENTIAL: 'CONFIDENTIAL'
}

export interface CalendarReminderActions {
    DISPLAY: 'DISPLAY'
    EMAIL: 'EMAIL'
    AUDIO: 'AUDIO'
}

export const CALENDAR_REMINDER_ACTIONS: CalendarReminderActions = {
    DISPLAY: 'DISPLAY',
    EMAIL: 'EMAIL',
    AUDIO: 'AUDIO'
}

export interface CalendarEditScopes {
    OCCURRENCE: 'occurrence'
    FOLLOWING: 'following'
    SERIES: 'series'
}

export const CALENDAR_EDIT_SCOPES: CalendarEditScopes = {
    OCCURRENCE: 'occurrence',
    FOLLOWING: 'following',
    SERIES: 'series'
}

export interface CalendarFeedModes {
    FULL: 'full'
    BUSY: 'busy'
}

export const CALENDAR_FEED_MODES: CalendarFeedModes = {
    FULL: 'full',
    BUSY: 'busy'
}

export interface CalendarColors {
    BLUE: 'blue'
    SKY: 'sky'
    TEAL: 'teal'
    GREEN: 'green'
    LIME: 'lime'
    YELLOW: 'yellow'
    ORANGE: 'orange'
    RED: 'red'
    PINK: 'pink'
    PURPLE: 'purple'
    GRAY: 'gray'
}

export const CALENDAR_COLORS: CalendarColors = {
    BLUE: 'blue',
    SKY: 'sky',
    TEAL: 'teal',
    GREEN: 'green',
    LIME: 'lime',
    YELLOW: 'yellow',
    ORANGE: 'orange',
    RED: 'red',
    PINK: 'pink',
    PURPLE: 'purple',
    GRAY: 'gray'
}

export interface CalendarSubscriptionStatuses {
    ACTIVE: 'active'
    FAILING: 'failing'
    STOPPED: 'stopped'
}

export const CALENDAR_SUBSCRIPTION_STATUSES: CalendarSubscriptionStatuses = {
    ACTIVE: 'active',
    FAILING: 'failing',
    STOPPED: 'stopped'
}

export interface CalendarSubscriptionErrors {
    UNREACHABLE: 'unreachable'
    TOO_LARGE: 'too-large'
    NOT_A_CALENDAR: 'not-a-calendar'
    TOO_MANY_EVENTS: 'too-many-events'
}

export const CALENDAR_SUBSCRIPTION_ERRORS: CalendarSubscriptionErrors = {
    UNREACHABLE: 'unreachable',
    TOO_LARGE: 'too-large',
    NOT_A_CALENDAR: 'not-a-calendar',
    TOO_MANY_EVENTS: 'too-many-events'
}

export interface CalendarKinds {
    EVENTS: 'events'
    TODOS: 'todos'
}

export const CALENDAR_KINDS: CalendarKinds = {
    EVENTS: 'events',
    TODOS: 'todos'
}

export interface TodoStatuses {
    NEEDS_ACTION: 'NEEDS-ACTION'
    IN_PROCESS: 'IN-PROCESS'
    COMPLETED: 'COMPLETED'
    CANCELLED: 'CANCELLED'
}

export const TODO_STATUSES: TodoStatuses = {
    NEEDS_ACTION: 'NEEDS-ACTION',
    IN_PROCESS: 'IN-PROCESS',
    COMPLETED: 'COMPLETED',
    CANCELLED: 'CANCELLED'
}

export interface TodoStates {
    OPEN: 'open'
    DONE: 'done'
    ALL: 'all'
}

export const TODO_STATES: TodoStates = {
    OPEN: 'open',
    DONE: 'done',
    ALL: 'all'
}

export interface CollectionAccessLevels {
    READ: 'read'
    WRITE: 'write'
}

export const COLLECTION_ACCESS_LEVELS: CollectionAccessLevels = {
    READ: 'read',
    WRITE: 'write'
}

export interface CollectionRights {
    OWNER: 'owner'
    WRITE: 'write'
    READ: 'read'
}

export const COLLECTION_RIGHTS: CollectionRights = {
    OWNER: 'owner',
    WRITE: 'write',
    READ: 'read'
}