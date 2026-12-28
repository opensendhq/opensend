import { SITE_CHANGELOG_AREAS, SITE_CHANGELOG_KINDS } from '@/constants/site-changelog-sets'
import type { SiteChangelogChange } from '@/types/interfaces/site-changelog'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_WEBHOOK_EVENTS } from '@repo/api/constants/dashboard-sets'
import { fillPath } from '@repo/api/constants/paths'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_CHANGELOG_INBOX_EVENT_START: string = 'inbox.'

export const SITE_CHANGELOG_INBOX_EVENT_COUNT: number = valuesOf(DASHBOARD_WEBHOOK_EVENTS).filter(
  (event) => event.startsWith(SITE_CHANGELOG_INBOX_EVENT_START),
).length

export const SITE_CHANGELOG_INBOX_DOCS: string = fillPath(APP_PATHS.DOCS_TOPIC, {
  topic: 'inboxes',
})

export const SITE_CHANGELOG_INBOX_CHANGES: SiteChangelogChange[] = [
  {
    kind: SITE_CHANGELOG_KINDS.NEW,
    area: SITE_CHANGELOG_AREAS.EMAILS,
    lead: () => m['site.changelog.notes.inboxThreadsLead'](),
    line: () => m['site.changelog.notes.inboxThreadsLine'](),
    to: SITE_CHANGELOG_INBOX_DOCS,
  },
  {
    kind: SITE_CHANGELOG_KINDS.NEW,
    area: SITE_CHANGELOG_AREAS.EMAILS,
    lead: () => m['site.changelog.notes.inboxAnswersLead'](),
    line: () => m['site.changelog.notes.inboxAnswersLine'](),
    to: SITE_CHANGELOG_INBOX_DOCS,
  },
  {
    kind: SITE_CHANGELOG_KINDS.NEW,
    area: SITE_CHANGELOG_AREAS.EMAILS,
    lead: () => m['site.changelog.notes.inboxDraftsLead'](),
    line: () => m['site.changelog.notes.inboxDraftsLine'](),
    to: SITE_CHANGELOG_INBOX_DOCS,
  },
  {
    kind: SITE_CHANGELOG_KINDS.NEW,
    area: SITE_CHANGELOG_AREAS.AGENTS,
    lead: () => m['site.changelog.notes.inboxAgentLead'](),
    line: () => m['site.changelog.notes.inboxAgentLine'](),
    to: SITE_CHANGELOG_INBOX_DOCS,
  },
  {
    kind: SITE_CHANGELOG_KINDS.NEW,
    area: SITE_CHANGELOG_AREAS.EMAILS,
    lead: () => m['site.changelog.notes.inboxForwardingLead'](),
    line: () => m['site.changelog.notes.inboxForwardingLine'](),
    to: SITE_CHANGELOG_INBOX_DOCS,
  },
  {
    kind: SITE_CHANGELOG_KINDS.NEW,
    area: SITE_CHANGELOG_AREAS.EMAILS,
    lead: () => m['site.changelog.notes.inboxSenderLead'](),
    line: () => m['site.changelog.notes.inboxSenderLine'](),
    to: SITE_CHANGELOG_INBOX_DOCS,
  },
  {
    kind: SITE_CHANGELOG_KINDS.NEW,
    area: SITE_CHANGELOG_AREAS.DEVELOPERS,
    lead: () =>
      m['site.changelog.notes.inboxEventsLead']({ count: SITE_CHANGELOG_INBOX_EVENT_COUNT }),
    line: () => m['site.changelog.notes.inboxEventsLine'](),
    to: fillPath(APP_PATHS.DOCS_TOPIC, { topic: 'webhooks' }),
  },
  {
    kind: SITE_CHANGELOG_KINDS.NEW,
    area: SITE_CHANGELOG_AREAS.DEVELOPERS,
    lead: () => m['site.changelog.notes.inboxImportLead'](),
    line: () => m['site.changelog.notes.inboxImportLine'](),
    to: fillPath(APP_PATHS.DOCS_TOPIC, { topic: 'resend' }),
  },
  {
    kind: SITE_CHANGELOG_KINDS.IMPROVED,
    area: SITE_CHANGELOG_AREAS.AGENTS,
    lead: () => m['site.changelog.notes.askShownLead'](),
    line: () => m['site.changelog.notes.askShownLine'](),
    to: fillPath(APP_PATHS.DOCS_TOPIC, { topic: 'mcp' }),
  },
  {
    kind: SITE_CHANGELOG_KINDS.IMPROVED,
    area: SITE_CHANGELOG_AREAS.DEVELOPERS,
    lead: () => m['site.changelog.notes.alsoNeedsLead'](),
    line: () => m['site.changelog.notes.alsoNeedsLine'](),
    to: fillPath(APP_PATHS.DOCS_TOPIC, { topic: 'authentication' }),
  },
]
