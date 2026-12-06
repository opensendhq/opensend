import {
  SITE_CHANGELOG_AREAS,
  SITE_CHANGELOG_KINDS,
  SITE_CHANGELOG_SECONDS_PER_MINUTE,
} from '@/constants/site-changelog-sets'
import type { SiteChangelogRelease } from '@/types/interfaces/site-changelog'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { fillPath } from '@repo/api/constants/paths'

const docs = (topic: string): string => fillPath(APP_PATHS.DOCS_TOPIC, { topic })

export const SITE_CHANGELOG_SDK: SiteChangelogRelease[] = [
  {
    date: '2026-12-06',
    version: '1.0.0',
    published: '2026-12-06',
    title: () => m['site.changelog.releases.sdk100Title'](),
    summary: () => m['site.changelog.releases.sdk100Summary'](),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkCallsLead'](),
        line: () => m['site.changelog.notes.sdkCallsLine'](),
        to: docs('sdk'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkErrorsLead'](),
        line: () =>
          m['site.changelog.notes.sdkErrorsLine']({ seconds: DOCS_INDEX.sdk.timeoutSeconds }),
        to: docs('errors'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkFetchLead'](),
        line: () => m['site.changelog.notes.sdkFetchLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkRepeatsLead'](),
        line: () => m['site.changelog.notes.sdkRepeatsLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkSignaturesLead'](),
        line: () =>
          m['site.changelog.notes.sdkSignaturesLine']({
            minutes: DOCS_INDEX.sdk.toleranceSeconds / SITE_CHANGELOG_SECONDS_PER_MINUTE,
          }),
        to: docs('webhooks'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.DEVELOPERS,
        lead: () => m['site.changelog.notes.sdkEnvLead'](),
        line: () =>
          m['site.changelog.notes.sdkEnvLine']({
            keyEnv: DOCS_INDEX.sdk.keyEnv,
            urlEnv: DOCS_INDEX.sdk.urlEnv,
          }),
      },
    ],
  },
]
