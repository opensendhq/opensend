export interface ThreadSorts {
  NEWEST: 'newest'
  OLDEST: 'oldest'
  SENDER: 'sender'
  SUBJECT: 'subject'
}

export const THREAD_SORTS: ThreadSorts = {
    NEWEST: 'newest',
    OLDEST: 'oldest',
    SENDER: 'sender',
    SUBJECT: 'subject'
}

export interface InboxCategories {
    PRIMARY: 'primary'
    PROMOTIONS: 'promotions'
    UPDATES: 'updates'
    SOCIAL: 'social'
    FORUMS: 'forums'
}

export interface ThreadWaitSettings {
    DEFAULT_TIMEOUT_SECONDS: number
    DEADLINE_MARGIN_SECONDS: number
}

export const THREAD_WAIT: ThreadWaitSettings = {
    DEFAULT_TIMEOUT_SECONDS: 30,
    DEADLINE_MARGIN_SECONDS: 15
}
