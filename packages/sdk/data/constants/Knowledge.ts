export interface KnowledgeKinds {
    NOTE: 'note'
    FILE: 'file'
    LINK: 'link'
}

export const KNOWLEDGE_KINDS: KnowledgeKinds = {
    NOTE: 'note',
    FILE: 'file',
    LINK: 'link'
}

export interface KnowledgeLevels {
    WORKSPACE: 'workspace'
    DOMAIN: 'domain'
    ADDRESS: 'address'
}

export const KNOWLEDGE_LEVELS: KnowledgeLevels = {
    WORKSPACE: 'workspace',
    DOMAIN: 'domain',
    ADDRESS: 'address'
}

export interface KnowledgeStatuses {
    QUEUED: 'queued'
    PROCESSING: 'processing'
    READY: 'ready'
    FAILED: 'failed'
}

export const KNOWLEDGE_STATUSES: KnowledgeStatuses = {
    QUEUED: 'queued',
    PROCESSING: 'processing',
    READY: 'ready',
    FAILED: 'failed'
}

export interface KnowledgeFailures {
    UNSUPPORTED: 'unsupported'
    EMPTY: 'empty'
    TOO_LARGE: 'too_large'
    FETCH_FAILED: 'fetch_failed'
    BLOCKED_URL: 'blocked_url'
    CONVERSION_FAILED: 'conversion_failed'
    INDEX_FAILED: 'index_failed'
    OVER_ALLOWANCE: 'over_allowance'
    MISSING_FILE: 'missing_file'
}

export const KNOWLEDGE_FAILURES: KnowledgeFailures = {
    UNSUPPORTED: 'unsupported',
    EMPTY: 'empty',
    TOO_LARGE: 'too_large',
    FETCH_FAILED: 'fetch_failed',
    BLOCKED_URL: 'blocked_url',
    CONVERSION_FAILED: 'conversion_failed',
    INDEX_FAILED: 'index_failed',
    OVER_ALLOWANCE: 'over_allowance',
    MISSING_FILE: 'missing_file'
}

export interface KnowledgeOrigins {
    APP: 'app'
    API: 'api'
    ASSISTANT: 'assistant'
    MCP: 'mcp'
}

export const KNOWLEDGE_ORIGINS: KnowledgeOrigins = {
    APP: 'app',
    API: 'api',
    ASSISTANT: 'assistant',
    MCP: 'mcp'
}

export interface KnowledgeRefreshDayChoices {
    DAY: 1
    WEEK: 7
    MONTH: 30
}

export const KNOWLEDGE_REFRESH_DAY_CHOICES: KnowledgeRefreshDayChoices = {
    DAY: 1,
    WEEK: 7,
    MONTH: 30
}

export interface KnowledgeSuggestionKinds {
    LEARNED: 'learned'
    QUESTION: 'question'
}

export const KNOWLEDGE_SUGGESTION_KINDS: KnowledgeSuggestionKinds = {
    LEARNED: 'learned',
    QUESTION: 'question'
}

export interface KnowledgeSuggestionStatuses {
    PENDING: 'pending'
    ACCEPTED: 'accepted'
    DISMISSED: 'dismissed'
}

export const KNOWLEDGE_SUGGESTION_STATUSES: KnowledgeSuggestionStatuses = {
    PENDING: 'pending',
    ACCEPTED: 'accepted',
    DISMISSED: 'dismissed'
}

export interface KnowledgeFlagKinds {
    DUPLICATE: 'duplicate'
    CONFLICT: 'conflict'
}

export const KNOWLEDGE_FLAG_KINDS: KnowledgeFlagKinds = {
    DUPLICATE: 'duplicate',
    CONFLICT: 'conflict'
}

export interface KnowledgeFlagStatuses {
    OPEN: 'open'
    DISMISSED: 'dismissed'
}

export const KNOWLEDGE_FLAG_STATUSES: KnowledgeFlagStatuses = {
    OPEN: 'open',
    DISMISSED: 'dismissed'
}

export interface KnowledgeConnectorKinds {
    SITE: 'site'
    SITEMAP: 'sitemap'
    FEED: 'feed'
    ZENDESK: 'zendesk'
}

export const KNOWLEDGE_CONNECTOR_KINDS: KnowledgeConnectorKinds = {
    SITE: 'site',
    SITEMAP: 'sitemap',
    FEED: 'feed',
    ZENDESK: 'zendesk'
}

export interface KnowledgeConnectorStatuses {
    QUEUED: 'queued'
    SYNCING: 'syncing'
    READY: 'ready'
    FAILED: 'failed'
}

export const KNOWLEDGE_CONNECTOR_STATUSES: KnowledgeConnectorStatuses = {
    QUEUED: 'queued',
    SYNCING: 'syncing',
    READY: 'ready',
    FAILED: 'failed'
}