import { DocsViewTable } from '@/components/docs/docs-view-table'
import { DOCS_VIEWS } from '@/constants/docs-views'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { docsPagePath } from '@/constants/docs-nav'
import { SITE_SUPPORT_CODES, SITE_SUPPORT_LOGS_PATH } from '@/constants/site-support'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'

export function SiteSupportKinds() {
  return (
    <div className="grid min-w-0 gap-4">
      <DocsViewTable view={DOCS_VIEWS.KINDS} />
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <MoreLink to={docsPagePath(DOCS_HEADS.ERRORS.slug)} className="no-underline">
          {m['site.support.readCodes']({ count: SITE_SUPPORT_CODES })}
        </MoreLink>
        <MoreLink to={SITE_SUPPORT_LOGS_PATH} className="no-underline">
          {m['site.support.readLogs']()}
        </MoreLink>
      </div>
    </div>
  )
}
