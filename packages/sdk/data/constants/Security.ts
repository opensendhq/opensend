export interface StepUpMethods {
    EMAIL: 'email'
    TOTP: 'totp'
}

export const STEP_UP_METHODS: StepUpMethods = {
    EMAIL: 'email',
    TOTP: 'totp'
}

export interface StepUpErrorCodes {
    STEP_UP_REQUIRED: 'step_up_required'
    STEP_UP_NOT_APPLICABLE: 'step_up_not_applicable'
    STEP_UP_THROTTLED: 'step_up_throttled'
    STEP_UP_UNDELIVERABLE: 'step_up_undeliverable'
    STEP_UP_CODE_INVALID: 'step_up_code_invalid'
    STEP_UP_CODE_EXPIRED: 'step_up_code_expired'
    STEP_UP_LOCKED: 'step_up_locked'
}

export const STEP_UP_ERROR_CODES: StepUpErrorCodes = {
    STEP_UP_REQUIRED: 'step_up_required',
    STEP_UP_NOT_APPLICABLE: 'step_up_not_applicable',
    STEP_UP_THROTTLED: 'step_up_throttled',
    STEP_UP_UNDELIVERABLE: 'step_up_undeliverable',
    STEP_UP_CODE_INVALID: 'step_up_code_invalid',
    STEP_UP_CODE_EXPIRED: 'step_up_code_expired',
    STEP_UP_LOCKED: 'step_up_locked'
}

export interface SecurityEventKinds {
    SIGN_IN: 'sign-in'
    SESSION_REVOKED: 'session-revoked'
    SESSIONS_REVOKED: 'sessions-revoked'
    PASSWORD_CHANGED: 'password-changed'
    PASSWORD_RESET: 'password-reset'
    TWO_FACTOR_ENABLED: 'two-factor-enabled'
    TWO_FACTOR_DISABLED: 'two-factor-disabled'
    PASSKEY_ADDED: 'passkey-added'
    PASSKEY_REMOVED: 'passkey-removed'
    SOCIAL_CONNECTED: 'social-connected'
    SOCIAL_DISCONNECTED: 'social-disconnected'
    MEMBER_ADDED: 'member-added'
    MEMBER_REMOVED: 'member-removed'
    MEMBER_ROLE_CHANGED: 'member-role-changed'
    INVITATION_SENT: 'invitation-sent'
    INVITATION_REVOKED: 'invitation-revoked'
    ROLE_CREATED: 'role-created'
    ROLE_CHANGED: 'role-changed'
    ROLE_DELETED: 'role-deleted'
    TWO_FACTOR_REQUIREMENT_CHANGED: 'two-factor-requirement-changed'
    ADDRESS_PASSWORD_SET: 'address-password-set'
    ADDRESS_PASSWORD_REMOVED: 'address-password-removed'
    CALENDAR_LOGIN_CREATED: 'calendar-login-created'
    CALENDAR_LOGIN_REVOKED: 'calendar-login-revoked'
    DIRECTORY_SYNC_CONNECTED: 'directory-sync-connected'
    DIRECTORY_SYNC_DISCONNECTED: 'directory-sync-disconnected'
    DIRECTORY_SYNC_TOKEN_ROTATED: 'directory-sync-token-rotated'
    DIRECTORY_SYNC_CHANGED: 'directory-sync-changed'
    CONNECTOR_CONNECTED: 'connector-connected'
    CONNECTOR_DISCONNECTED: 'connector-disconnected'
    CONNECTOR_CHANGED: 'connector-changed'
    OWNERSHIP_OFFERED: 'ownership-offered'
    OWNERSHIP_TRANSFERRED: 'ownership-transferred'
    ADDRESS_ACCESS_GRANTED: 'address-access-granted'
    ADDRESS_ACCESS_REVOKED: 'address-access-revoked'
    DOMAIN_ACCESS_GRANTED: 'domain-access-granted'
    DOMAIN_ACCESS_REVOKED: 'domain-access-revoked'
}

export const SECURITY_EVENT_KINDS: SecurityEventKinds = {
    SIGN_IN: 'sign-in',
    SESSION_REVOKED: 'session-revoked',
    SESSIONS_REVOKED: 'sessions-revoked',
    PASSWORD_CHANGED: 'password-changed',
    PASSWORD_RESET: 'password-reset',
    TWO_FACTOR_ENABLED: 'two-factor-enabled',
    TWO_FACTOR_DISABLED: 'two-factor-disabled',
    PASSKEY_ADDED: 'passkey-added',
    PASSKEY_REMOVED: 'passkey-removed',
    SOCIAL_CONNECTED: 'social-connected',
    SOCIAL_DISCONNECTED: 'social-disconnected',
    MEMBER_ADDED: 'member-added',
    MEMBER_REMOVED: 'member-removed',
    MEMBER_ROLE_CHANGED: 'member-role-changed',
    INVITATION_SENT: 'invitation-sent',
    INVITATION_REVOKED: 'invitation-revoked',
    ROLE_CREATED: 'role-created',
    ROLE_CHANGED: 'role-changed',
    ROLE_DELETED: 'role-deleted',
    TWO_FACTOR_REQUIREMENT_CHANGED: 'two-factor-requirement-changed',
    ADDRESS_PASSWORD_SET: 'address-password-set',
    ADDRESS_PASSWORD_REMOVED: 'address-password-removed',
    CALENDAR_LOGIN_CREATED: 'calendar-login-created',
    CALENDAR_LOGIN_REVOKED: 'calendar-login-revoked',
    DIRECTORY_SYNC_CONNECTED: 'directory-sync-connected',
    DIRECTORY_SYNC_DISCONNECTED: 'directory-sync-disconnected',
    DIRECTORY_SYNC_TOKEN_ROTATED: 'directory-sync-token-rotated',
    DIRECTORY_SYNC_CHANGED: 'directory-sync-changed',
    CONNECTOR_CONNECTED: 'connector-connected',
    CONNECTOR_DISCONNECTED: 'connector-disconnected',
    CONNECTOR_CHANGED: 'connector-changed',
    OWNERSHIP_OFFERED: 'ownership-offered',
    OWNERSHIP_TRANSFERRED: 'ownership-transferred',
    ADDRESS_ACCESS_GRANTED: 'address-access-granted',
    ADDRESS_ACCESS_REVOKED: 'address-access-revoked',
    DOMAIN_ACCESS_GRANTED: 'domain-access-granted',
    DOMAIN_ACCESS_REVOKED: 'domain-access-revoked'
}

export interface SecurityEventScopes {
    ACCOUNT: 'account'
    WORKSPACE: 'workspace'
}

export const SECURITY_EVENT_SCOPES: SecurityEventScopes = {
    ACCOUNT: 'account',
    WORKSPACE: 'workspace'
}