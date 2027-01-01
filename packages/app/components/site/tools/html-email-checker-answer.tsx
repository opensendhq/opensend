import { SiteToolFindings } from '@/components/site/site-tool-findings'
import { HtmlEmailCheckerPlaces } from '@/components/site/tools/html-email-checker-places'
import { HtmlEmailCheckerSize } from '@/components/site/tools/html-email-checker-size'
import { HTML_EMAIL_CHECK_TEXTS } from '@/constants/html-email-check-texts'
import {
  HTML_CHECKER_ERRORS,
  HTML_CHECKER_ERROR_TEXTS,
  HTML_CHECKER_NO_TEXT,
} from '@/constants/site-tool-html-email-checker'
import { SITE_TOOL_FINDING_KINDS, SITE_TOOL_IDS, siteToolPath } from '@/constants/site-tools'
import type { HtmlCheckerStateProps } from '@/types/interfaces/site-tool-html-email-checker'
import { FileHtml } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { MoreLink } from '@repo/ui/components/more-link'

export function HtmlEmailCheckerAnswer({ state }: HtmlCheckerStateProps) {
  const { report, error, onShow } = state
  const slot = error ? HTML_CHECKER_ERROR_TEXTS[error] : HTML_CHECKER_NO_TEXT

  return (
    <>
      <div aria-live="polite" className="flex min-w-0 flex-col gap-4">
        {report ? (
          <HtmlEmailCheckerSize report={report} />
        ) : (
          <>
            <EmptySlot icon={FileHtml} title={slot.title()} description={slot.line()} />
            {error === HTML_CHECKER_ERRORS.WHOLE ? (
              <MoreLink to={siteToolPath(SITE_TOOL_IDS.EML_VIEWER)} className="self-center">
                {m['site.tools.htmlEmailChecker.wholeAction']()}
              </MoreLink>
            ) : null}
          </>
        )}
      </div>
      {report ? (
        <div className="border-t pt-5">
          <SiteToolFindings
            items={report.problems.map(({ id, kind, values, places }) => ({
              id,
              kind,
              title: HTML_EMAIL_CHECK_TEXTS[id].title(values),
              line: HTML_EMAIL_CHECK_TEXTS[id].line?.(values),
              action:
                places.length > 0 && kind !== SITE_TOOL_FINDING_KINDS.GOOD ? (
                  <HtmlEmailCheckerPlaces places={places} onShow={onShow} />
                ) : null,
            }))}
          />
        </div>
      ) : null}
    </>
  )
}
