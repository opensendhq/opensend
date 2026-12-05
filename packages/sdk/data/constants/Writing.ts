export interface RewriteTargets {
    SUBJECT: 'subject'
    BODY: 'body'
}

export const REWRITE_TARGETS: RewriteTargets = {
    SUBJECT: 'subject',
    BODY: 'body'
}

export interface RewriteActions {
    SHORTEN: 'shorten'
    LENGTHEN: 'lengthen'
    REPHRASE: 'rephrase'
    FORMAL: 'formal'
    CASUAL: 'casual'
    CUSTOM: 'custom'
}

export const REWRITE_ACTIONS: RewriteActions = {
    SHORTEN: 'shorten',
    LENGTHEN: 'lengthen',
    REPHRASE: 'rephrase',
    FORMAL: 'formal',
    CASUAL: 'casual',
    CUSTOM: 'custom'
}