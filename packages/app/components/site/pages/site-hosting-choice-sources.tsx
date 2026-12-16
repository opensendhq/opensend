import {
  SITE_HOSTING_CHOICE_SOURCE_LINKS_CLASS,
  siteHostingChoiceSourceHead,
  siteHostingChoiceSourceRows,
} from '@/constants/site-hosting-choice'
import type { SiteHostingChoiceSourcesProps } from '@/types/interfaces/site-hosting-choice'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'

export function SiteHostingChoiceSources({ sources }: SiteHostingChoiceSourcesProps) {
  return (
    <ResponsiveTable
      flush
      label={m['site.hostingChoice.sourcesTable']()}
      head={siteHostingChoiceSourceHead()}
      rows={siteHostingChoiceSourceRows(sources)}
      cell={(value, column, row) =>
        column === 0 ? (
          value
        ) : (
          <span className={SITE_HOSTING_CHOICE_SOURCE_LINKS_CLASS}>
            {sources[row]?.pages.map((page) => (
              <MoreLink key={page.url} to={page.url} external>
                {page.name}
              </MoreLink>
            ))}
          </span>
        )
      }
    />
  )
}
