import { HtmlEmailCheckerPlaces } from '@/components/site/tools/html-email-checker-places'
import {
  HTML_CHECKER_ADDRESS_CLASS,
  HTML_CHECKER_WIDE_CELL,
  HTML_CHECKER_WIDE_WIDTH,
} from '@/constants/site-tool-html-email-checker'
import { htmlCheckerAddress } from '@/lib/html-checker'
import type {
  HtmlCheckerLinkRow,
  HtmlCheckerPictureRow,
} from '@/types/interfaces/site-tool-html-email-checker'
import type { HtmlCheckerShow } from '@/types/types/site-tool-html-email-checker'
import { m } from '@repo/messages/paraglide/messages'
import { CopyButton } from '@repo/ui/components/copy-button'
import type { DataColumn } from '@repo/ui/types/types/ui'

export const htmlCheckerLinkColumns = (
  onShow: HtmlCheckerShow,
): DataColumn<HtmlCheckerLinkRow>[] => [
  {
    id: 'place',
    header: m['site.tools.htmlEmailChecker.links.place'](),
    cell: ({ places }) => <HtmlEmailCheckerPlaces places={places} onShow={onShow} />,
  },
  {
    id: 'text',
    header: m['site.tools.htmlEmailChecker.links.text'](),
    cell: ({ text }) => (
      <span title={text} className={text ? 'text-foreground' : undefined}>
        {text || m['site.tools.htmlEmailChecker.links.none']()}
      </span>
    ),
  },
  {
    id: 'address',
    header: m['site.tools.htmlEmailChecker.links.address'](),
    width: HTML_CHECKER_WIDE_WIDTH,
    className: HTML_CHECKER_WIDE_CELL,
    cell: ({ href }) => (
      <div className="flex min-w-0 items-center gap-1">
        <span title={href} className={HTML_CHECKER_ADDRESS_CLASS}>
          {href || m['site.tools.htmlEmailChecker.links.noAddress']()}
        </span>
        {href ? <CopyButton value={href} /> : null}
      </div>
    ),
  },
]

export const htmlCheckerPictureColumns = (
  onShow: HtmlCheckerShow,
): DataColumn<HtmlCheckerPictureRow>[] => [
  {
    id: 'place',
    header: m['site.tools.htmlEmailChecker.pictures.place'](),
    cell: ({ places }) => <HtmlEmailCheckerPlaces places={places} onShow={onShow} />,
  },
  {
    id: 'alt',
    header: m['site.tools.htmlEmailChecker.pictures.alt'](),
    cell: ({ alt, ground }) => {
      if (ground) return m['site.tools.htmlEmailChecker.pictures.ground']()
      if (alt === null) return m['site.tools.htmlEmailChecker.pictures.noAlt']()
      if (!alt.trim()) return m['site.tools.htmlEmailChecker.pictures.emptyAlt']()
      return (
        <span title={alt} className="text-foreground">
          {alt}
        </span>
      )
    },
  },
  {
    id: 'address',
    header: m['site.tools.htmlEmailChecker.pictures.address'](),
    width: HTML_CHECKER_WIDE_WIDTH,
    className: HTML_CHECKER_WIDE_CELL,
    cell: (picture) => {
      const address = htmlCheckerAddress(picture)
      return (
        <span title={address} className={HTML_CHECKER_ADDRESS_CLASS}>
          {address}
        </span>
      )
    },
  },
]
