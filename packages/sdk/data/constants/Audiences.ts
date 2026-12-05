export interface AudienceBuiltins {
  DEFAULT: 'default'
}

export const AUDIENCE_BUILTINS: AudienceBuiltins = {
    DEFAULT: 'default'
}

export interface AudienceMemberSorts {
  LAST_HEARD_NEWEST: 'last-heard-newest'
  LAST_HEARD_OLDEST: 'last-heard-oldest'
  ADDED_NEWEST: 'added-newest'
  ADDED_OLDEST: 'added-oldest'
  NAME: 'name'
}

export const AUDIENCE_MEMBER_SORTS: AudienceMemberSorts = {
    LAST_HEARD_NEWEST: 'last-heard-newest',
    LAST_HEARD_OLDEST: 'last-heard-oldest',
    ADDED_NEWEST: 'added-newest',
    ADDED_OLDEST: 'added-oldest',
    NAME: 'name'
}

export interface AudienceMemberStatuses {
    SUBSCRIBED: 'subscribed'
    UNSUBSCRIBED: 'unsubscribed'
}

export const AUDIENCE_MEMBER_STATUSES: AudienceMemberStatuses = {
    SUBSCRIBED: 'subscribed',
    UNSUBSCRIBED: 'unsubscribed'
}