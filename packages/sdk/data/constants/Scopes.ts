export interface ApiScopes {
    EMAILS_SEND: 'emails:send'
    EMAILS_READ: 'emails:read'
    DRAFTS_READ: 'drafts:read'
    DRAFTS_WRITE: 'drafts:write'
    THREADS_READ: 'threads:read'
    THREADS_WRITE: 'threads:write'
    FILES_READ: 'files:read'
    FILES_WRITE: 'files:write'
    LABELS_READ: 'labels:read'
    LABELS_WRITE: 'labels:write'
    CONTACTS_READ: 'contacts:read'
    CONTACTS_WRITE: 'contacts:write'
    AUDIENCES_READ: 'audiences:read'
    AUDIENCES_WRITE: 'audiences:write'
    CALENDAR_READ: 'calendar:read'
    CALENDAR_WRITE: 'calendar:write'
    TEMPLATES_READ: 'templates:read'
    TEMPLATES_WRITE: 'templates:write'
    DOMAINS_READ: 'domains:read'
    DOMAINS_WRITE: 'domains:write'
    WEBHOOKS_READ: 'webhooks:read'
    WEBHOOKS_WRITE: 'webhooks:write'
    RULES_READ: 'rules:read'
    RULES_WRITE: 'rules:write'
    CONNECTIONS_READ: 'connections:read'
    MEMBERS_READ: 'members:read'
    MEMBERS_WRITE: 'members:write'
    ROLES_READ: 'roles:read'
    ROLES_WRITE: 'roles:write'
    SETTINGS_READ: 'settings:read'
    SETTINGS_WRITE: 'settings:write'
    KEYS_WRITE: 'keys:write'
    KEYS_READ: 'keys:read'
    KEYS_MANAGE: 'keys:manage'
    FORMS_READ: 'forms:read'
    FORMS_WRITE: 'forms:write'
    KNOWLEDGE_READ: 'knowledge:read'
    KNOWLEDGE_WRITE: 'knowledge:write'
    AUTOMATIONS_READ: 'automations:read'
    AUTOMATIONS_WRITE: 'automations:write'
    TASKS_READ: 'tasks:read'
    TASKS_WRITE: 'tasks:write'
    CONNECTORS_READ: 'connectors:read'
    CONNECTORS_USE: 'connectors:use'
    CONNECTORS_WRITE: 'connectors:write'
    PROFILES_READ: 'profiles:read'
    PROFILES_WRITE: 'profiles:write'
    BILLING_READ: 'billing:read'
    BILLING_WRITE: 'billing:write'
    ACCOUNT_READ: 'account:read'
    ACCOUNT_WRITE: 'account:write'
}

export const API_SCOPES: ApiScopes = {
    EMAILS_SEND: 'emails:send',
    EMAILS_READ: 'emails:read',
    DRAFTS_READ: 'drafts:read',
    DRAFTS_WRITE: 'drafts:write',
    THREADS_READ: 'threads:read',
    THREADS_WRITE: 'threads:write',
    FILES_READ: 'files:read',
    FILES_WRITE: 'files:write',
    LABELS_READ: 'labels:read',
    LABELS_WRITE: 'labels:write',
    CONTACTS_READ: 'contacts:read',
    CONTACTS_WRITE: 'contacts:write',
    AUDIENCES_READ: 'audiences:read',
    AUDIENCES_WRITE: 'audiences:write',
    CALENDAR_READ: 'calendar:read',
    CALENDAR_WRITE: 'calendar:write',
    TEMPLATES_READ: 'templates:read',
    TEMPLATES_WRITE: 'templates:write',
    DOMAINS_READ: 'domains:read',
    DOMAINS_WRITE: 'domains:write',
    WEBHOOKS_READ: 'webhooks:read',
    WEBHOOKS_WRITE: 'webhooks:write',
    RULES_READ: 'rules:read',
    RULES_WRITE: 'rules:write',
    CONNECTIONS_READ: 'connections:read',
    MEMBERS_READ: 'members:read',
    MEMBERS_WRITE: 'members:write',
    ROLES_READ: 'roles:read',
    ROLES_WRITE: 'roles:write',
    SETTINGS_READ: 'settings:read',
    SETTINGS_WRITE: 'settings:write',
    KEYS_WRITE: 'keys:write',
    KEYS_READ: 'keys:read',
    KEYS_MANAGE: 'keys:manage',
    FORMS_READ: 'forms:read',
    FORMS_WRITE: 'forms:write',
    KNOWLEDGE_READ: 'knowledge:read',
    KNOWLEDGE_WRITE: 'knowledge:write',
    AUTOMATIONS_READ: 'automations:read',
    AUTOMATIONS_WRITE: 'automations:write',
    TASKS_READ: 'tasks:read',
    TASKS_WRITE: 'tasks:write',
    CONNECTORS_READ: 'connectors:read',
    CONNECTORS_USE: 'connectors:use',
    CONNECTORS_WRITE: 'connectors:write',
    PROFILES_READ: 'profiles:read',
    PROFILES_WRITE: 'profiles:write',
    BILLING_READ: 'billing:read',
    BILLING_WRITE: 'billing:write',
    ACCOUNT_READ: 'account:read',
    ACCOUNT_WRITE: 'account:write'
}

export interface ConsolePermissions {
    ADDRESSES_ALL: 'addresses:all'
    API_KEYS_READ: 'api-keys:read'
    API_KEYS_WRITE: 'api-keys:write'
    BILLING_READ: 'billing:read'
    BILLING_WRITE: 'billing:write'
    WORKSPACE_MANAGE: 'workspace:manage'
}

export type ConsolePermission = ConsolePermissions[keyof ConsolePermissions]

export const CONSOLE_PERMISSIONS: ConsolePermissions = {
    ADDRESSES_ALL: 'addresses:all',
    API_KEYS_READ: 'api-keys:read',
    API_KEYS_WRITE: 'api-keys:write',
    BILLING_READ: 'billing:read',
    BILLING_WRITE: 'billing:write',
    WORKSPACE_MANAGE: 'workspace:manage'
}