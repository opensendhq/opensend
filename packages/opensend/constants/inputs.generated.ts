import { OPENSEND_FIELD_KINDS } from '#opensend/constants/cli'
import type { OpenSendInputField } from '#opensend/types/interfaces/cli'

export const OPENSEND_INPUTS: Record<string, OpenSendInputField[]> = {
  'emails.send': [
    { name: 'from', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'to', kind: OPENSEND_FIELD_KINDS.LIST, required: true },
    { name: 'cc', kind: OPENSEND_FIELD_KINDS.LIST, required: false },
    { name: 'bcc', kind: OPENSEND_FIELD_KINDS.LIST, required: false },
    { name: 'replyTo', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'subject', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'html', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'text', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'headers', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
    { name: 'tags', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
    { name: 'template', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
    { name: 'attachments', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
    { name: 'scheduledAt', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'idempotencyKey', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'emails.batch': [
    { name: 'emails', kind: OPENSEND_FIELD_KINDS.JSON, required: true },
    { name: 'validation', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'idempotencyKey', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'emails.update': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'scheduledAt', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'emails.cancel': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'emails.get': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'emails.list': [
    { name: 'q', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'offset', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'after', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'before', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'range', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'from', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'to', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'status', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'mode', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'broadcasts.create': [
    { name: 'name', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'audienceId', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'topicId', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'subject', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'from', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'replyTo', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'html', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'text', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'design', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
  ],
  'broadcasts.update': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'name', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'audienceId', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'topicId', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'subject', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'from', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'replyTo', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'html', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'text', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'design', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
  ],
  'broadcasts.send': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'scheduledAt', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'broadcasts.test': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'to', kind: OPENSEND_FIELD_KINDS.LIST, required: true },
  ],
  'broadcasts.duplicate': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'name', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'broadcasts.get': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'broadcasts.list': [
    { name: 'q', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'offset', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'after', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'before', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'status', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'audienceId', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'broadcasts.remove': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'audiences.create': [
    { name: 'name', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'audiences.list': [
    { name: 'q', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'offset', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'after', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'before', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'range', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'from', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'to', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'contact', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'audiences.get': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'audiences.update': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'name', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'audiences.remove': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'audiences.join': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'contact', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'audiences.leave': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'contact', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'templates.create': [
    { name: 'name', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'alias', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'subject', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'html', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'design', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
    { name: 'starter', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'style', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'text', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'from', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'replyTo', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'defaults', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
  ],
  'templates.get': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'templates.list': [
    { name: 'q', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'offset', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'after', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'before', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'status', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'templates.update': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'name', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'alias', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'subject', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'html', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'design', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
    { name: 'text', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'from', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'replyTo', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'defaults', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
  ],
  'templates.edit': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'operations', kind: OPENSEND_FIELD_KINDS.JSON, required: true },
  ],
  'templates.publish': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'templates.test': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'to', kind: OPENSEND_FIELD_KINDS.LIST, required: true },
    { name: 'from', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'variables', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
  ],
  'templates.render': [
    { name: 'design', kind: OPENSEND_FIELD_KINDS.JSON, required: true },
    { name: 'variables', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
    { name: 'marks', kind: OPENSEND_FIELD_KINDS.FLAG, required: false },
  ],
  'templates.duplicate': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'name', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'templates.versions': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'offset', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
  ],
  'templates.version': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'version', kind: OPENSEND_FIELD_KINDS.NUMBER, required: true },
  ],
  'templates.restore': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'version', kind: OPENSEND_FIELD_KINDS.NUMBER, required: true },
  ],
  'templates.remove': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'templates.starters': [
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'offset', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'q', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'category', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'templates.starter': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'style', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'automations.create': [
    { name: 'name', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'description', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'trigger', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
    { name: 'steps', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
    { name: 'settings', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
  ],
  'automations.update': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'name', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'description', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'trigger', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
    { name: 'steps', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
    { name: 'settings', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
  ],
  'automations.publish': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'automations.pause': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'runs', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'automations.resume': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'automations.test': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'email', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'data', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
  ],
  'automations.enroll': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'email', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'contactId', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'data', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
  ],
  'automations.duplicate': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'name', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'automations.get': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'automations.list': [
    { name: 'q', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'offset', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'after', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'before', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'status', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'automations.remove': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'runs.list': [
    { name: 'q', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'offset', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'after', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'before', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'automationId', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'status', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'runs.get': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'automationId', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'runs.cancel': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'automationId', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'runs.retry': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'automationId', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'events.send': [
    { name: 'name', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'email', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'contactId', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'data', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
    { name: 'idempotencyKey', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'events.create': [
    { name: 'name', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'schema', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
  ],
  'events.list': [
    { name: 'q', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'offset', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'after', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'before', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'events.get': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'events.update': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'schema', kind: OPENSEND_FIELD_KINDS.JSON, required: true },
  ],
  'events.remove': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'metrics.get': [
    { name: 'range', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'from', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'to', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'domain', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'domains.create': [
    { name: 'name', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'region', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'openTracking', kind: OPENSEND_FIELD_KINDS.FLAG, required: false },
    { name: 'clickTracking', kind: OPENSEND_FIELD_KINDS.FLAG, required: false },
  ],
  'domains.verify': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'domains.get': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'domains.list': [
    { name: 'q', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'offset', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'after', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'before', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'status', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'region', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'domains.update': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'openTracking', kind: OPENSEND_FIELD_KINDS.FLAG, required: false },
    { name: 'clickTracking', kind: OPENSEND_FIELD_KINDS.FLAG, required: false },
  ],
  'domains.remove': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'apiKeys.create': [
    { name: 'name', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'access', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'domainId', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'mode', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'apiKeys.enroll': [
    { name: 'name', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'token', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'access', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'domainId', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'apiKeys.list': [
    { name: 'q', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'offset', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'after', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'before', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'access', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'mode', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'apiKeys.remove': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'webhooks.create': [
    { name: 'url', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'events', kind: OPENSEND_FIELD_KINDS.LIST, required: false },
    { name: 'format', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'secret', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'webhooks.list': [
    { name: 'q', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'offset', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'after', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'before', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'status', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'webhooks.update': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'url', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'events', kind: OPENSEND_FIELD_KINDS.LIST, required: false },
    { name: 'status', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'format', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'webhooks.remove': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'webhooks.test': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'webhooks.deliveries': [
    { name: 'q', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'offset', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'after', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'before', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'imports.inspect': [
    { name: 'source', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'apiKey', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'imports.create': [
    { name: 'source', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'apiKey', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'resources', kind: OPENSEND_FIELD_KINDS.LIST, required: false },
  ],
  'imports.get': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'imports.list': [
    { name: 'q', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'offset', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'after', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'before', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'status', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'imports.cancel': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'images.add': [
    { name: 'url', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'images.upload': [
    { name: 'name', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'content', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'images.list': [
    { name: 'q', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'offset', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'after', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'before', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'status', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'images.get': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'images.remove': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'billing.plans': [
  ],
  'billing.checkout': [
    { name: 'planId', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'interval', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'billing.portal': [
  ],
  'billing.invoices': [
  ],
  'contacts.create': [
    { name: 'email', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'firstName', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'lastName', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'status', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'properties', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
    { name: 'audienceIds', kind: OPENSEND_FIELD_KINDS.LIST, required: false },
    { name: 'topics', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
  ],
  'contacts.list': [
    { name: 'q', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'offset', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'after', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'before', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'audienceId', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'status', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'contacts.get': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'contacts.update': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'firstName', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'lastName', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'status', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'properties', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
    { name: 'topics', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
  ],
  'contacts.remove': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'contactProperties.create': [
    { name: 'key', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'type', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'fallback', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'contactProperties.list': [
    { name: 'q', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'offset', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'after', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'before', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'contactProperties.get': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'contactProperties.update': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'fallback', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'contactProperties.remove': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'topics.create': [
    { name: 'name', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'description', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'defaultSubscription', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'visibility', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'topics.list': [
    { name: 'q', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'offset', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'after', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'before', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'contact', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'topics.get': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'topics.update': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'name', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'description', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'visibility', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'topics.remove': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'suppressions.create': [
    { name: 'email', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'suppressions.list': [
    { name: 'q', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'reason', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'cursor', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'suppressions.remove': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'inbound.list': [
    { name: 'q', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'offset', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'after', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'before', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'range', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'from', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'to', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'domain', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'inbound.get': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'logs.list': [
    { name: 'q', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'offset', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'after', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'before', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'range', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'from', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'to', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'method', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'outcome', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'keyId', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'resourceId', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'tool', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'logs.get': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'workspace.get': [
  ],
  'workspace.update': [
    { name: 'name', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'unsubscribePage', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
    { name: 'billingEmail', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'replyTo', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'hostImages', kind: OPENSEND_FIELD_KINDS.FLAG, required: false },
  ],
  'members.invite': [
    { name: 'email', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'name', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'role', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'members.list': [
    { name: 'q', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'limit', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'offset', kind: OPENSEND_FIELD_KINDS.NUMBER, required: false },
    { name: 'after', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'before', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'role', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'status', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'members.update': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
    { name: 'role', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'resend', kind: OPENSEND_FIELD_KINDS.FLAG, required: false },
  ],
  'members.remove': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'server.get': [
  ],
  'account.get': [
  ],
  'methods.list': [
    { name: 'namespace', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
  ],
  'workspace.close': [
    { name: 'confirm', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'server.update': [
    { name: 'signUps', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'limits', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
  ],
  'ask.send': [
    { name: 'messages', kind: OPENSEND_FIELD_KINDS.JSON, required: true },
    { name: 'page', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'run', kind: OPENSEND_FIELD_KINDS.JSON, required: false },
  ],
  'ask.chats': [
  ],
  'ask.chat': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
  'ask.save': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: false },
    { name: 'entries', kind: OPENSEND_FIELD_KINDS.JSON, required: true },
  ],
  'ask.forget': [
    { name: 'id', kind: OPENSEND_FIELD_KINDS.TEXT, required: true },
  ],
}
