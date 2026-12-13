import { SITE_CHANGELOG_AREAS, SITE_CHANGELOG_KINDS } from '@/constants/site-changelog-sets'
import type { SiteChangelogRelease } from '@/types/interfaces/site-changelog'
import { APP_NAME } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import {
  PRODUCT_IMAGE,
  PRODUCT_NAME,
  PRODUCT_SERVER_COMMAND,
  PRODUCT_SERVER_PACKAGE,
} from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'

const docs = (topic: string): string => fillPath(APP_PATHS.DOCS_TOPIC, { topic })

export const SITE_CHANGELOG_SERVER: SiteChangelogRelease[] = [
  {
    date: '2026-12-13',
    version: '0.1.0',
    published: '2026-12-13',
    title: () => m['site.changelog.releases.server010Title'](),
    summary: () => m['site.changelog.releases.server010Summary']({ product: PRODUCT_NAME }),
    changes: [
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverProgramLead'](),
        line: () => m['site.changelog.notes.serverProgramLine']({ command: PRODUCT_SERVER_COMMAND }),
        to: docs('self-hosting'),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverFormsLead'](),
        line: () =>
          m['site.changelog.notes.serverFormsLine']({
            image: PRODUCT_IMAGE,
            package: PRODUCT_SERVER_PACKAGE,
          }),
        to: APP_PATHS.SELF_HOST,
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverSetupLead'](),
        line: () => m['site.changelog.notes.serverSetupLine'](),
      },
      {
        kind: SITE_CHANGELOG_KINDS.NEW,
        area: SITE_CHANGELOG_AREAS.HOSTING,
        lead: () => m['site.changelog.notes.serverSendingLead']({ platform: APP_NAME }),
        line: () => m['site.changelog.notes.serverSendingLine']({ platform: APP_NAME }),
      },
    ],
  },
]
