export interface AutomationStatuses {
    DRAFT: 'draft'
    LIVE: 'live'
    PAUSED: 'paused'
    ARCHIVED: 'archived'
}

export const AUTOMATION_STATUSES: AutomationStatuses = {
    DRAFT: 'draft',
    LIVE: 'live',
    PAUSED: 'paused',
    ARCHIVED: 'archived'
}

export interface AutomationTriggerKinds {
    AUDIENCE_JOINED: 'audience_joined'
    FORM_SUBMITTED: 'form_submitted'
    EVENT: 'event'
    DATE: 'date'
    MANUAL: 'manual'
    EMAIL_RECEIVED: 'email_received'
}

export const AUTOMATION_TRIGGER_KINDS: AutomationTriggerKinds = {
    AUDIENCE_JOINED: 'audience_joined',
    FORM_SUBMITTED: 'form_submitted',
    EVENT: 'event',
    DATE: 'date',
    MANUAL: 'manual',
    EMAIL_RECEIVED: 'email_received'
}

export interface AutomationStepKinds {
    SEND_EMAIL: 'send_email'
    WAIT: 'wait'
    BRANCH: 'branch'
    ADD_TO_AUDIENCE: 'add_to_audience'
    REMOVE_FROM_AUDIENCE: 'remove_from_audience'
    UPDATE_FIELD: 'update_field'
    WEBHOOK: 'webhook'
    EXIT: 'exit'
    REPLY: 'reply'
}

export const AUTOMATION_STEP_KINDS: AutomationStepKinds = {
    SEND_EMAIL: 'send_email',
    WAIT: 'wait',
    BRANCH: 'branch',
    ADD_TO_AUDIENCE: 'add_to_audience',
    REMOVE_FROM_AUDIENCE: 'remove_from_audience',
    UPDATE_FIELD: 'update_field',
    WEBHOOK: 'webhook',
    EXIT: 'exit',
    REPLY: 'reply'
}

export interface AutomationWaitModes {
    DURATION: 'duration'
    UNTIL: 'until'
    EVENT: 'event'
    REPLY: 'reply'
}

export const AUTOMATION_WAIT_MODES: AutomationWaitModes = {
    DURATION: 'duration',
    UNTIL: 'until',
    EVENT: 'event',
    REPLY: 'reply'
}

export interface AutomationDurationUnits {
    MINUTES: 'minutes'
    HOURS: 'hours'
    DAYS: 'days'
    WEEKS: 'weeks'
}

export const AUTOMATION_DURATION_UNITS: AutomationDurationUnits = {
    MINUTES: 'minutes',
    HOURS: 'hours',
    DAYS: 'days',
    WEEKS: 'weeks'
}

export interface AutomationConditionKinds {
    EMAIL_OPENED: 'email_opened'
    EMAIL_CLICKED: 'email_clicked'
    IN_AUDIENCE: 'in_audience'
    FIELD: 'field'
    EVENT: 'event'
    REPLIED: 'replied'
    EMAIL_MATCHES: 'email_matches'
    AI_CHECK: 'ai_check'
    ADDRESS_CHECK: 'address_check'
}

export const AUTOMATION_CONDITION_KINDS: AutomationConditionKinds = {
    EMAIL_OPENED: 'email_opened',
    EMAIL_CLICKED: 'email_clicked',
    IN_AUDIENCE: 'in_audience',
    FIELD: 'field',
    EVENT: 'event',
    REPLIED: 'replied',
    EMAIL_MATCHES: 'email_matches',
    AI_CHECK: 'ai_check',
    ADDRESS_CHECK: 'address_check'
}

export interface AutomationAddressAccepts {
    VALID: 'valid'
    VALID_OR_RISKY: 'valid_or_risky'
}

export const AUTOMATION_ADDRESS_ACCEPTS: AutomationAddressAccepts = {
    VALID: 'valid',
    VALID_OR_RISKY: 'valid_or_risky'
}

export interface AutomationEmailMatches {
    ANY: 'any'
    REPLY: 'reply'
    NEW: 'new'
}

export const AUTOMATION_EMAIL_MATCHES: AutomationEmailMatches = {
    ANY: 'any',
    REPLY: 'reply',
    NEW: 'new'
}

export interface AutomationEmailFields {
    FROM: 'from'
    SUBJECT: 'subject'
    TEXT: 'text'
}

export const AUTOMATION_EMAIL_FIELDS: AutomationEmailFields = {
    FROM: 'from',
    SUBJECT: 'subject',
    TEXT: 'text'
}

export interface AutomationReplyModes {
    TEXT: 'text'
    AI: 'ai'
}

export const AUTOMATION_REPLY_MODES: AutomationReplyModes = {
    TEXT: 'text',
    AI: 'ai'
}

export interface AutomationFieldOperators {
    EQUALS: 'equals'
    NOT_EQUALS: 'not_equals'
    CONTAINS: 'contains'
    NOT_CONTAINS: 'not_contains'
    STARTS_WITH: 'starts_with'
    ENDS_WITH: 'ends_with'
    IS_SET: 'is_set'
    IS_NOT_SET: 'is_not_set'
    GREATER_THAN: 'greater_than'
    LESS_THAN: 'less_than'
}

export const AUTOMATION_FIELD_OPERATORS: AutomationFieldOperators = {
    EQUALS: 'equals',
    NOT_EQUALS: 'not_equals',
    CONTAINS: 'contains',
    NOT_CONTAINS: 'not_contains',
    STARTS_WITH: 'starts_with',
    ENDS_WITH: 'ends_with',
    IS_SET: 'is_set',
    IS_NOT_SET: 'is_not_set',
    GREATER_THAN: 'greater_than',
    LESS_THAN: 'less_than'
}

export interface AutomationDateFields {
    BIRTHDAY: 'birthday'
    JOINED: 'joined'
}

export const AUTOMATION_DATE_FIELDS: AutomationDateFields = {
    BIRTHDAY: 'birthday',
    JOINED: 'joined'
}

export interface AutomationValueSources {
    STATIC: 'static'
    CONTACT: 'contact'
    EVENT: 'event'
}

export const AUTOMATION_VALUE_SOURCES: AutomationValueSources = {
    STATIC: 'static',
    CONTACT: 'contact',
    EVENT: 'event'
}

export interface AutomationEnrollmentStatuses {
    ACTIVE: 'active'
    COMPLETED: 'completed'
    EXITED: 'exited'
}

export const AUTOMATION_ENROLLMENT_STATUSES: AutomationEnrollmentStatuses = {
    ACTIVE: 'active',
    COMPLETED: 'completed',
    EXITED: 'exited'
}

export interface AutomationEnrollmentSources {
    TRIGGER: 'trigger'
    MANUAL: 'manual'
    API: 'api'
}

export const AUTOMATION_ENROLLMENT_SOURCES: AutomationEnrollmentSources = {
    TRIGGER: 'trigger',
    MANUAL: 'manual',
    API: 'api'
}

export interface AutomationExitReasons {
    COMPLETED: 'completed'
    EXIT_STEP: 'exit_step'
    UNSUBSCRIBED: 'unsubscribed'
    SUPPRESSED: 'suppressed'
    LEFT_AUDIENCE: 'left_audience'
    REMOVED: 'removed'
    ARCHIVED: 'archived'
    FAILED: 'failed'
}

export const AUTOMATION_EXIT_REASONS: AutomationExitReasons = {
    COMPLETED: 'completed',
    EXIT_STEP: 'exit_step',
    UNSUBSCRIBED: 'unsubscribed',
    SUPPRESSED: 'suppressed',
    LEFT_AUDIENCE: 'left_audience',
    REMOVED: 'removed',
    ARCHIVED: 'archived',
    FAILED: 'failed'
}

export interface AutomationHoldReasons {
    WINDOW: 'window'
    QUOTA: 'quota'
    LANE: 'lane'
    RETRY: 'retry'
    AI_LIMIT: 'ai_limit'
}

export const AUTOMATION_HOLD_REASONS: AutomationHoldReasons = {
    WINDOW: 'window',
    QUOTA: 'quota',
    LANE: 'lane',
    RETRY: 'retry',
    AI_LIMIT: 'ai_limit'
}

export interface AutomationPauseReasons {
    MANUAL: 'manual'
    SENDER_REFUSED: 'sender_refused'
    KEY_REVOKED: 'key_revoked'
    TEMPLATE_UNAVAILABLE: 'template_unavailable'
    AUDIENCE_MISSING: 'audience_missing'
    PLAN_LIMIT: 'plan_limit'
}

export const AUTOMATION_PAUSE_REASONS: AutomationPauseReasons = {
    MANUAL: 'manual',
    SENDER_REFUSED: 'sender_refused',
    KEY_REVOKED: 'key_revoked',
    TEMPLATE_UNAVAILABLE: 'template_unavailable',
    AUDIENCE_MISSING: 'audience_missing',
    PLAN_LIMIT: 'plan_limit'
}

export interface AutomationRunOutcomes {
    SENT: 'sent'
    SKIPPED: 'skipped'
    WAITED: 'waited'
    YES: 'yes'
    NO: 'no'
    ADDED: 'added'
    REMOVED: 'removed'
    UPDATED: 'updated'
    CALLED: 'called'
    EXITED: 'exited'
    FAILED: 'failed'
}

export const AUTOMATION_RUN_OUTCOMES: AutomationRunOutcomes = {
    SENT: 'sent',
    SKIPPED: 'skipped',
    WAITED: 'waited',
    YES: 'yes',
    NO: 'no',
    ADDED: 'added',
    REMOVED: 'removed',
    UPDATED: 'updated',
    CALLED: 'called',
    EXITED: 'exited',
    FAILED: 'failed'
}

export interface AutomationRunEvents {
    ENTERED: 'entered'
    STEP: 'step'
    COMPLETED: 'completed'
    EXITED: 'exited'
}

export const AUTOMATION_RUN_EVENTS: AutomationRunEvents = {
    ENTERED: 'entered',
    STEP: 'step',
    COMPLETED: 'completed',
    EXITED: 'exited'
}

export interface AutomationThreadRoles {
    STARTED: 'started'
    SENT: 'sent'
}

export const AUTOMATION_THREAD_ROLES: AutomationThreadRoles = {
    STARTED: 'started',
    SENT: 'sent'
}