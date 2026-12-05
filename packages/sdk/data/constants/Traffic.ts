export interface TrafficDirections {
    INBOUND: 'inbound'
    OUTBOUND: 'outbound'
}

export const TRAFFIC_DIRECTIONS: TrafficDirections = {
    INBOUND: 'inbound',
    OUTBOUND: 'outbound'
}

export interface TrafficOutcomes {
    DELIVERED: 'delivered'
    DEFERRED: 'deferred'
    BOUNCED: 'bounced'
    SUPPRESSED: 'suppressed'
    COMPLAINED: 'complained'
    REJECTED: 'rejected'
    FAILED: 'failed'
    FORWARDED: 'forwarded'
    FILED: 'filed'
    SPAM: 'spam'
    ROUTED: 'routed'
    REFUSED: 'refused'
    DROPPED: 'dropped'
    REPORT: 'report'
}

export const TRAFFIC_OUTCOMES: TrafficOutcomes = {
    DELIVERED: 'delivered',
    DEFERRED: 'deferred',
    BOUNCED: 'bounced',
    SUPPRESSED: 'suppressed',
    COMPLAINED: 'complained',
    REJECTED: 'rejected',
    FAILED: 'failed',
    FORWARDED: 'forwarded',
    FILED: 'filed',
    SPAM: 'spam',
    ROUTED: 'routed',
    REFUSED: 'refused',
    DROPPED: 'dropped',
    REPORT: 'report'
}

export interface TrafficReasons {
    UNKNOWN_RECIPIENT: 'unknown_recipient'
    ADDRESS_LIMITS: 'address_limits'
    BLOCKED_SENDER: 'blocked_sender'
    RULE: 'rule'
    GROUP_POLICY: 'group_policy'
    UNREADABLE: 'unreadable'
    TOO_LARGE: 'too_large'
    REPORT_REFUSED: 'report_refused'
}

export const TRAFFIC_REASONS: TrafficReasons = {
    UNKNOWN_RECIPIENT: 'unknown_recipient',
    ADDRESS_LIMITS: 'address_limits',
    BLOCKED_SENDER: 'blocked_sender',
    RULE: 'rule',
    GROUP_POLICY: 'group_policy',
    UNREADABLE: 'unreadable',
    TOO_LARGE: 'too_large',
    REPORT_REFUSED: 'report_refused'
}