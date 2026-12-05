export interface ContactSources {
    MANUAL: 'manual'
    AUTO: 'auto'
    FORM: 'form'
}

export const CONTACT_SOURCES: ContactSources = {
    MANUAL: 'manual',
    AUTO: 'auto',
    FORM: 'form'
}

export interface PeopleSorts {
  RECENT: 'recent'
  NAME: 'name'
  THREADS: 'threads'
}

export const PEOPLE_SORTS: PeopleSorts = {
    RECENT: 'recent',
    NAME: 'name',
    THREADS: 'threads'
}

export interface ContactThreadSorts {
  NEWEST: 'newest'
  OLDEST: 'oldest'
  SENDER: 'sender'
  SUBJECT: 'subject'
}

export const CONTACT_THREAD_SORTS: ContactThreadSorts = {
    NEWEST: 'newest',
    OLDEST: 'oldest',
    SENDER: 'sender',
    SUBJECT: 'subject'
}

export interface ContactBlockLists {
  BLOCKED_SENDERS: 'blockedSenders'
  BLOCKED_DOMAINS: 'blockedDomains'
}

export const CONTACT_BLOCK_LISTS: ContactBlockLists = {
    BLOCKED_SENDERS: 'blockedSenders',
    BLOCKED_DOMAINS: 'blockedDomains'
}

export interface ContactPhotoTypes {
  PNG: 'image/png'
  JPEG: 'image/jpeg'
  WEBP: 'image/webp'
  GIF: 'image/gif'
}

export const CONTACT_PHOTO_TYPES: ContactPhotoTypes = {
    PNG: 'image/png',
    JPEG: 'image/jpeg',
    WEBP: 'image/webp',
    GIF: 'image/gif'
}

export interface ContactCardLabels {
    HOME: 'home'
    WORK: 'work'
    MOBILE: 'mobile'
    MAIN: 'main'
    FAX: 'fax'
    PAGER: 'pager'
    OTHER: 'other'
}

export const CONTACT_CARD_LABELS: ContactCardLabels = {
    HOME: 'home',
    WORK: 'work',
    MOBILE: 'mobile',
    MAIN: 'main',
    FAX: 'fax',
    PAGER: 'pager',
    OTHER: 'other'
}

export interface ContactCardKinds {
    INDIVIDUAL: 'individual'
    GROUP: 'group'
}

export const CONTACT_CARD_KINDS: ContactCardKinds = {
    INDIVIDUAL: 'individual',
    GROUP: 'group'
}

export interface ContactCardDuplicateReasons {
    EMAIL: 'email'
    PHONE: 'phone'
    NAME: 'name'
}

export const CONTACT_CARD_DUPLICATE_REASONS: ContactCardDuplicateReasons = {
    EMAIL: 'email',
    PHONE: 'phone',
    NAME: 'name'
}