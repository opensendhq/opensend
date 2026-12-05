export interface SubscriptionStatuses {
    ACTIVE: 'active'
    KEPT: 'kept'
    UNSUBSCRIBED: 'unsubscribed'
}

export const SUBSCRIPTION_STATUSES: SubscriptionStatuses = {
    ACTIVE: 'active',
    KEPT: 'kept',
    UNSUBSCRIBED: 'unsubscribed'
}

export interface SubscriptionSorts {
    RECENT: 'recent'
    MOST: 'most'
    EMAILS: 'emails'
    READ: 'read'
    UNREAD: 'unread'
    NAME: 'name'
}

export const SUBSCRIPTION_SORTS: SubscriptionSorts = {
    RECENT: 'recent',
    MOST: 'most',
    EMAILS: 'emails',
    READ: 'read',
    UNREAD: 'unread',
    NAME: 'name'
}

export interface SubscriptionBatchRefusals {
    ALREADY_UNSUBSCRIBED: 'already_unsubscribed'
    NO_METHOD: 'no_method'
}

export const SUBSCRIPTION_BATCH_REFUSALS: SubscriptionBatchRefusals = {
    ALREADY_UNSUBSCRIBED: 'already_unsubscribed',
    NO_METHOD: 'no_method'
}

export interface SubscriptionDestinations {
    ARCHIVE: 'archive'
    BIN: 'bin'
    LABEL: 'label'
}

export const SUBSCRIPTION_DESTINATIONS: SubscriptionDestinations = {
    ARCHIVE: 'archive',
    BIN: 'bin',
    LABEL: 'label'
}

export interface UnsubscribeMethods {
    ONE_CLICK: 'one-click'
    EMAIL: 'email'
    LINK: 'link'
}

export const UNSUBSCRIBE_METHODS: UnsubscribeMethods = {
    ONE_CLICK: 'one-click',
    EMAIL: 'email',
    LINK: 'link'
}