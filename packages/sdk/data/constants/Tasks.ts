export interface TaskStatuses {
    ACTIVE: 'active'
    PAUSED: 'paused'
}

export const TASK_STATUSES: TaskStatuses = {
    ACTIVE: 'active',
    PAUSED: 'paused'
}

export interface TaskPauseReasons {
    USER: 'user'
    FAILURES: 'failures'
    PLAN_LIMIT: 'plan_limit'
}

export const TASK_PAUSE_REASONS: TaskPauseReasons = {
    USER: 'user',
    FAILURES: 'failures',
    PLAN_LIMIT: 'plan_limit'
}

export interface TaskTriggerKinds {
    SCHEDULE: 'schedule'
    MAIL: 'mail'
    MANUAL: 'manual'
}

export const TASK_TRIGGER_KINDS: TaskTriggerKinds = {
    SCHEDULE: 'schedule',
    MAIL: 'mail',
    MANUAL: 'manual'
}

export interface TaskCadences {
    HOURLY: 'hourly'
    DAILY: 'daily'
    MONTHLY: 'monthly'
}

export const TASK_CADENCES: TaskCadences = {
    HOURLY: 'hourly',
    DAILY: 'daily',
    MONTHLY: 'monthly'
}

export interface TaskAutonomies {
    ASK: 'ask'
    ORGANIZE: 'organize'
    REPLY: 'reply'
}

export const TASK_AUTONOMIES: TaskAutonomies = {
    ASK: 'ask',
    ORGANIZE: 'organize',
    REPLY: 'reply'
}

export interface TaskModels {
    STANDARD: 'standard'
    ADVANCED: 'advanced'
}

export const TASK_MODELS: TaskModels = {
    STANDARD: 'standard',
    ADVANCED: 'advanced'
}

export interface TaskNotifyModes {
    ALWAYS: 'always'
    ATTENTION: 'attention'
    NEVER: 'never'
}

export const TASK_NOTIFY_MODES: TaskNotifyModes = {
    ALWAYS: 'always',
    ATTENTION: 'attention',
    NEVER: 'never'
}

export interface TaskToolkits {
    CONTACTS: 'contacts'
    AUDIENCES: 'audiences'
    TEMPLATES: 'templates'
    TRACKING: 'tracking'
    TRANSLATE: 'translate'
    FILES: 'files'
    NOTES: 'notes'
    DRAFTS: 'drafts'
    SENT: 'sent'
    INSIGHTS: 'insights'
    SUBSCRIPTIONS: 'subscriptions'
    CALENDAR: 'calendar'
    KNOWLEDGE: 'knowledge'
    CONNECTORS: 'connectors'
    WEB: 'web'
}

export const TASK_TOOLKITS: TaskToolkits = {
    CONTACTS: 'contacts',
    AUDIENCES: 'audiences',
    TEMPLATES: 'templates',
    TRACKING: 'tracking',
    TRANSLATE: 'translate',
    FILES: 'files',
    NOTES: 'notes',
    DRAFTS: 'drafts',
    SENT: 'sent',
    INSIGHTS: 'insights',
    SUBSCRIPTIONS: 'subscriptions',
    CALENDAR: 'calendar',
    KNOWLEDGE: 'knowledge',
    CONNECTORS: 'connectors',
    WEB: 'web'
}

export interface TaskRunStatuses {
    QUEUED: 'queued'
    RUNNING: 'running'
    WAITING: 'waiting'
    DONE: 'done'
    FAILED: 'failed'
    CANCELLED: 'cancelled'
}

export const TASK_RUN_STATUSES: TaskRunStatuses = {
    QUEUED: 'queued',
    RUNNING: 'running',
    WAITING: 'waiting',
    DONE: 'done',
    FAILED: 'failed',
    CANCELLED: 'cancelled'
}

export interface TaskRunErrors {
    AI_LIMIT: 'ai_limit'
    AI_UNAVAILABLE: 'ai_unavailable'
    NO_PROGRESS: 'no_progress'
    ATTEMPTS: 'attempts'
}

export const TASK_RUN_ERRORS: TaskRunErrors = {
    AI_LIMIT: 'ai_limit',
    AI_UNAVAILABLE: 'ai_unavailable',
    NO_PROGRESS: 'no_progress',
    ATTEMPTS: 'attempts'
}

export interface TaskRunStepRoles {
    USER: 'user'
    ASSISTANT: 'assistant'
}

export const TASK_RUN_STEP_ROLES: TaskRunStepRoles = {
    USER: 'user',
    ASSISTANT: 'assistant'
}

export interface TaskApprovalStatuses {
    PENDING: 'pending'
    APPROVED: 'approved'
    DENIED: 'denied'
    EXPIRED: 'expired'
    CANCELLED: 'cancelled'
}

export const TASK_APPROVAL_STATUSES: TaskApprovalStatuses = {
    PENDING: 'pending',
    APPROVED: 'approved',
    DENIED: 'denied',
    EXPIRED: 'expired',
    CANCELLED: 'cancelled'
}