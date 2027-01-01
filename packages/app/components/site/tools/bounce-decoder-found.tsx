import { SiteToolFindings } from '@/components/site/site-tool-findings'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsPagePath } from '@/constants/docs-nav'
import { SITE_TOOL_REFERENCE_CELL_CLASS } from '@/constants/site-tool-reference'
import {
  bounceAnswerCode,
  bounceAnswerFindings,
  bounceAnswerMeans,
  bounceAnswerRows,
  bounceAnswerTitle,
  bounceAnswerWords,
} from '@/lib/bounce-answer'
import type { BounceDecoderFoundProps } from '@/types/interfaces/site-tool-bounce-decoder'
import { MoreLink } from '@repo/ui/components/more-link'
import { PropertyList } from '@repo/ui/components/property-list'

export function BounceDecoderFound({ answer }: BounceDecoderFoundProps) {
  const code = bounceAnswerCode(answer)
  const rows = bounceAnswerRows(answer)
  const words = bounceAnswerWords(answer)

  return (
    <>
      <div className="grid grid-cols-1 gap-1.5">
        {code ? <code className={SITE_TOOL_REFERENCE_CELL_CLASS}>{code}</code> : null}
        <h3 className="text-foreground text-balance text-xl font-medium leading-7">
          {bounceAnswerTitle(answer)}
        </h3>
        <p className="text-muted-foreground text-pretty text-sm leading-6">
          {bounceAnswerMeans(answer)}
        </p>
      </div>
      <SiteToolFindings
        items={bounceAnswerFindings(answer).map(({ page, ...finding }) => ({
          ...finding,
          action: page ? (
            <MoreLink to={docsPagePath(page)}>{DOCS_BOUNCE_HEADS[page]?.title}</MoreLink>
          ) : null,
        }))}
        className="border-t pt-5"
      />
      {rows.length > 0 ? (
        <div className="border-t pt-5">
          <PropertyList items={rows} columns={2} />
        </div>
      ) : null}
      {words.length > 0 ? (
        <div className="border-t pt-5">
          <PropertyList items={words} columns={1} />
        </div>
      ) : null}
    </>
  )
}
