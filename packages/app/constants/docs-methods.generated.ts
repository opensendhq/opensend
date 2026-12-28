import { DOCS_METHODS_EMAILS } from '@/constants/docs-methods/emails.generated'
import { DOCS_METHODS_INBOUND } from '@/constants/docs-methods/inbound.generated'
import { DOCS_METHODS_INBOXES } from '@/constants/docs-methods/inboxes.generated'
import { DOCS_METHODS_LABELS } from '@/constants/docs-methods/labels.generated'
import { DOCS_METHODS_THREADS } from '@/constants/docs-methods/threads.generated'
import { DOCS_METHODS_NOTES } from '@/constants/docs-methods/notes.generated'
import { DOCS_METHODS_DRAFTS } from '@/constants/docs-methods/drafts.generated'
import { DOCS_METHODS_DOMAINS } from '@/constants/docs-methods/domains.generated'
import { DOCS_METHODS_TEMPLATES } from '@/constants/docs-methods/templates.generated'
import { DOCS_METHODS_IMAGES } from '@/constants/docs-methods/images.generated'
import { DOCS_METHODS_BROADCASTS } from '@/constants/docs-methods/broadcasts.generated'
import { DOCS_METHODS_AUDIENCES } from '@/constants/docs-methods/audiences.generated'
import { DOCS_METHODS_CONTACTS } from '@/constants/docs-methods/contacts.generated'
import { DOCS_METHODS_CONTACT_PROPERTIES } from '@/constants/docs-methods/contact-properties.generated'
import { DOCS_METHODS_TOPICS } from '@/constants/docs-methods/topics.generated'
import { DOCS_METHODS_SUPPRESSIONS } from '@/constants/docs-methods/suppressions.generated'
import { DOCS_METHODS_AUTOMATIONS } from '@/constants/docs-methods/automations.generated'
import { DOCS_METHODS_RUNS } from '@/constants/docs-methods/runs.generated'
import { DOCS_METHODS_EVENTS } from '@/constants/docs-methods/events.generated'
import { DOCS_METHODS_WEBHOOKS } from '@/constants/docs-methods/webhooks.generated'
import { DOCS_METHODS_METRICS } from '@/constants/docs-methods/metrics.generated'
import { DOCS_METHODS_LOGS } from '@/constants/docs-methods/logs.generated'
import { DOCS_METHODS_API_KEYS } from '@/constants/docs-methods/api-keys.generated'
import { DOCS_METHODS_IMPORTS } from '@/constants/docs-methods/imports.generated'
import { DOCS_METHODS_WORKSPACE } from '@/constants/docs-methods/workspace.generated'
import { DOCS_METHODS_MEMBERS } from '@/constants/docs-methods/members.generated'
import { DOCS_METHODS_BILLING } from '@/constants/docs-methods/billing.generated'
import { DOCS_METHODS_SERVER } from '@/constants/docs-methods/server.generated'
import { DOCS_METHODS_ACCOUNT } from '@/constants/docs-methods/account.generated'
import { DOCS_METHODS_METHODS } from '@/constants/docs-methods/methods.generated'
import { DOCS_METHODS_ASK } from '@/constants/docs-methods/ask.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS: Record<string, DashboardDocsMethod[]> = {
  'emails': DOCS_METHODS_EMAILS,
  'inbound': DOCS_METHODS_INBOUND,
  'inboxes': DOCS_METHODS_INBOXES,
  'labels': DOCS_METHODS_LABELS,
  'threads': DOCS_METHODS_THREADS,
  'notes': DOCS_METHODS_NOTES,
  'drafts': DOCS_METHODS_DRAFTS,
  'domains': DOCS_METHODS_DOMAINS,
  'templates': DOCS_METHODS_TEMPLATES,
  'images': DOCS_METHODS_IMAGES,
  'broadcasts': DOCS_METHODS_BROADCASTS,
  'audiences': DOCS_METHODS_AUDIENCES,
  'contacts': DOCS_METHODS_CONTACTS,
  'contact-properties': DOCS_METHODS_CONTACT_PROPERTIES,
  'topics': DOCS_METHODS_TOPICS,
  'suppressions': DOCS_METHODS_SUPPRESSIONS,
  'automations': DOCS_METHODS_AUTOMATIONS,
  'runs': DOCS_METHODS_RUNS,
  'events': DOCS_METHODS_EVENTS,
  'webhooks': DOCS_METHODS_WEBHOOKS,
  'metrics': DOCS_METHODS_METRICS,
  'logs': DOCS_METHODS_LOGS,
  'api-keys': DOCS_METHODS_API_KEYS,
  'imports': DOCS_METHODS_IMPORTS,
  'workspace': DOCS_METHODS_WORKSPACE,
  'members': DOCS_METHODS_MEMBERS,
  'billing': DOCS_METHODS_BILLING,
  'server': DOCS_METHODS_SERVER,
  'account': DOCS_METHODS_ACCOUNT,
  'methods': DOCS_METHODS_METHODS,
  'ask': DOCS_METHODS_ASK,
}
