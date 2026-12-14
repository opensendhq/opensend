export interface PlanIds {
    FREE: 'free'
    PROFESSIONAL: 'professional'
    STARTER: 'starter'
    BUSINESS: 'business'
    ENTERPRISE: 'enterprise'
}

export interface PaidPlanIds {
    PROFESSIONAL: 'professional'
    STARTER: 'starter'
    BUSINESS: 'business'
    ENTERPRISE: 'enterprise'
}

export interface BillingIntervals {
    MONTH: 'month'
    YEAR: 'year'
}

export interface BillingThemes {
    LIGHT: 'light'
    DARK: 'dark'
}

export interface BillingUsageWindows {
    ALL: 'all'
}

export interface BillingAlertKinds {
    PAYMENT_FAILED: 'payment_failed'
    PAY_AS_YOU_GO_PAUSED: 'pay_as_you_go_paused'
    SENDING_PAUSED: 'sending_paused'
    SPEND_LIMIT_REACHED: 'spend_limit_reached'
    AI_USED_UP: 'ai_used_up'
    PLAN_ENDING: 'plan_ending'
    SENDS_NEARLY_USED: 'sends_nearly_used'
    SPEND_NEARLY_REACHED: 'spend_nearly_reached'
    UPCOMING_CHARGE: 'upcoming_charge'
}

export interface BillingAlertSeverities {
    BLOCKED: 'blocked'
    WARNING: 'warning'
    INFO: 'info'
}

export interface BillingAlertTargets {
    BILLING: 'billing'
    USAGE: 'usage'
}

export interface BillingInvoiceSorts {
    NEWEST: 'newest'
    OLDEST: 'oldest'
}

export interface BillingInvoiceStatuses {
    DRAFT: 'draft'
    PENDING: 'pending'
    PAID: 'paid'
    REFUNDED: 'refunded'
    PARTIALLY_REFUNDED: 'partially_refunded'
    VOID: 'void'
}

export interface BillingInvoiceStarts {
    READY: 'ready'
    STARTED: 'started'
    REFUSED: 'refused'
}
export interface AddOns {
    DEDICATED_IP: 'dedicated-ip'
}

export interface DedicatedIpIneligibleReasons {
    PLAN: 'plan'
    VOLUME: 'volume'
}
