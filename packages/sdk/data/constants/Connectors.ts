export interface ConnectorScopes {
    ACCOUNT: 'account'
    WORKSPACE: 'workspace'
}

export const CONNECTOR_SCOPES: ConnectorScopes = {
    ACCOUNT: 'account',
    WORKSPACE: 'workspace'
}

export interface ConnectorStatuses {
    PENDING: 'pending'
    ACTIVE: 'active'
    EXPIRED: 'expired'
    PAUSED: 'paused'
}

export const CONNECTOR_STATUSES: ConnectorStatuses = {
    PENDING: 'pending',
    ACTIVE: 'active',
    EXPIRED: 'expired',
    PAUSED: 'paused'
}

export interface ConnectorAccessLevels {
    READ: 'read'
    FULL: 'full'
}

export const CONNECTOR_ACCESS_LEVELS: ConnectorAccessLevels = {
    READ: 'read',
    FULL: 'full'
}

export interface ConnectorFailures {
    EXPIRED: 'expired'
    REVOKED: 'revoked'
    FAILED: 'failed'
    DISABLED: 'disabled'
}

export const CONNECTOR_FAILURES: ConnectorFailures = {
    EXPIRED: 'expired',
    REVOKED: 'revoked',
    FAILED: 'failed',
    DISABLED: 'disabled'
}

export interface ConnectorPauseReasons {
    USER: 'user'
    PLAN: 'plan'
}

export const CONNECTOR_PAUSE_REASONS: ConnectorPauseReasons = {
    USER: 'user',
    PLAN: 'plan'
}

export interface ConnectorActionKinds {
    READ: 'read'
    CHANGE: 'change'
}

export const CONNECTOR_ACTION_KINDS: ConnectorActionKinds = {
    READ: 'read',
    CHANGE: 'change'
}

export interface ConnectorAuthKinds {
    SIGN_IN: 'sign-in'
    KEY: 'key'
}

export const CONNECTOR_AUTH_KINDS: ConnectorAuthKinds = {
    SIGN_IN: 'sign-in',
    KEY: 'key'
}

export interface ConnectorCallSources {
    CHAT: 'chat'
    TASK: 'task'
    API: 'api'
    MCP: 'mcp'
}

export const CONNECTOR_CALL_SOURCES: ConnectorCallSources = {
    CHAT: 'chat',
    TASK: 'task',
    API: 'api',
    MCP: 'mcp'
}

export interface ConnectorCallStatuses {
    OK: 'ok'
    FAILED: 'failed'
    REFUSED: 'refused'
}

export const CONNECTOR_CALL_STATUSES: ConnectorCallStatuses = {
    OK: 'ok',
    FAILED: 'failed',
    REFUSED: 'refused'
}