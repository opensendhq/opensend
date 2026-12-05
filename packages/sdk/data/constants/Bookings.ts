export interface BookingPageStatuses {
    ACTIVE: 'active'
    PAUSED: 'paused'
}

export const BOOKING_PAGE_STATUSES: BookingPageStatuses = {
    ACTIVE: 'active',
    PAUSED: 'paused'
}

export interface BookingPageProblems {
    SENDER: 'sender'
    HOST: 'host'
    HOURS: 'hours'
}

export const BOOKING_PAGE_PROBLEMS: BookingPageProblems = {
    SENDER: 'sender',
    HOST: 'host',
    HOURS: 'hours'
}

export interface BookingLocationKinds {
    VIDEO: 'video'
    PHONE: 'phone'
    IN_PERSON: 'in-person'
    NONE: 'none'
}

export const BOOKING_LOCATION_KINDS: BookingLocationKinds = {
    VIDEO: 'video',
    PHONE: 'phone',
    IN_PERSON: 'in-person',
    NONE: 'none'
}

export interface BookingQuestionKinds {
    TEXT: 'text'
    LONG_TEXT: 'long-text'
    PHONE: 'phone'
    CHOICE: 'choice'
    CHECKBOX: 'checkbox'
}

export const BOOKING_QUESTION_KINDS: BookingQuestionKinds = {
    TEXT: 'text',
    LONG_TEXT: 'long-text',
    PHONE: 'phone',
    CHOICE: 'choice',
    CHECKBOX: 'checkbox'
}

export interface BookingThemes {
    AUTO: 'auto'
    LIGHT: 'light'
    DARK: 'dark'
}

export const BOOKING_THEMES: BookingThemes = {
    AUTO: 'auto',
    LIGHT: 'light',
    DARK: 'dark'
}

export interface BookingStatuses {
    PENDING: 'pending'
    CONFIRMED: 'confirmed'
    DECLINED: 'declined'
    CANCELLED: 'cancelled'
}

export const BOOKING_STATUSES: BookingStatuses = {
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    DECLINED: 'declined',
    CANCELLED: 'cancelled'
}

export interface BookingViews {
    UPCOMING: 'upcoming'
    PENDING: 'pending'
    PAST: 'past'
    ENDED: 'ended'
}

export const BOOKING_VIEWS: BookingViews = {
    UPCOMING: 'upcoming',
    PENDING: 'pending',
    PAST: 'past',
    ENDED: 'ended'
}

export interface BookingPageSorts {
    OLDEST: 'oldest'
    NEWEST: 'newest'
    NAME: 'name'
    UPCOMING: 'upcoming'
}

export const BOOKING_PAGE_SORTS: BookingPageSorts = {
    OLDEST: 'oldest',
    NEWEST: 'newest',
    NAME: 'name',
    UPCOMING: 'upcoming'
}

export interface BookingActors {
    HOST: 'host'
    GUEST: 'guest'
}

export const BOOKING_ACTORS: BookingActors = {
    HOST: 'host',
    GUEST: 'guest'
}