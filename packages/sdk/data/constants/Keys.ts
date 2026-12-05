export interface ApiKeyStatuses {
  ACTIVE: 'active'
  INACTIVE: 'inactive'
  EXPIRED: 'expired'
  REVOKED: 'revoked'
}

export const API_KEY_STATUSES: ApiKeyStatuses = {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    EXPIRED: 'expired',
    REVOKED: 'revoked'
}

export interface ApiKeyEventTypes {
  CREATED: 'created'
  UPDATED: 'updated'
  ROTATED: 'rotated'
  REVOKED: 'revoked'
  DEACTIVATED: 'deactivated'
  REACTIVATED: 'reactivated'
  AUTH_FAILED: 'auth_failed'
  DELETED: 'deleted'
}

export const API_KEY_EVENT_TYPES: ApiKeyEventTypes = {
    CREATED: 'created',
    UPDATED: 'updated',
    ROTATED: 'rotated',
    REVOKED: 'revoked',
    DEACTIVATED: 'deactivated',
    REACTIVATED: 'reactivated',
    AUTH_FAILED: 'auth_failed',
    DELETED: 'deleted'
}

export interface AuditActorKinds {
  USER: 'user'
  API_KEY: 'apiKey'
}

export const AUDIT_ACTOR_KINDS: AuditActorKinds = {
    USER: 'user',
    API_KEY: 'apiKey'
}