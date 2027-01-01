import { GMAIL_CLIP_BYTES, GMAIL_CLIP_NEAR_BYTES } from '@/constants/html-email'
import { SITE_TOOL_FINDING_KINDS } from '@/constants/site-tools'
import { emailKilobytes, emailNumber } from '@/lib/html-email-size'
import type { HtmlCheckerReportProps } from '@/types/interfaces/site-tool-html-email-checker'
import type { SiteToolFindingKind } from '@/types/types/site-tools'
import { m } from '@repo/messages/paraglide/messages'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { Progress } from '@repo/ui/components/progress'
import { PROGRESS_TONES } from '@repo/ui/constants/ui'

export function HtmlEmailCheckerSize({ report }: HtmlCheckerReportProps) {
  const { bytes, problems } = report
  const limit = emailKilobytes(GMAIL_CLIP_BYTES)
  const label = m['site.tools.htmlEmailChecker.sizeLabel']({ limit })
  const countOf = (wanted: SiteToolFindingKind): string =>
    emailNumber(problems.filter(({ kind }) => kind === wanted).length)
  const isNear = bytes > GMAIL_CLIP_NEAR_BYTES
  const tone = isNear ? PROGRESS_TONES.WARN : PROGRESS_TONES.SUCCESS

  return (
    <div className="grid grid-cols-1 gap-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-[13px] leading-5">
        <span className="text-muted-foreground">{label}</span>
        <span className="text-foreground tabular-nums">
          <AnimatedNumber
            value={m['site.tools.htmlEmailChecker.sizeValue']({
              size: emailKilobytes(bytes),
              limit,
            })}
          />
        </span>
      </div>
      <Progress
        aria-label={label}
        value={(bytes / GMAIL_CLIP_BYTES) * 100}
        tone={bytes > GMAIL_CLIP_BYTES ? PROGRESS_TONES.ERROR : tone}
      />
      <p className="text-muted-foreground text-[13px] leading-5">
        {m['site.tools.htmlEmailChecker.summary']({
          problems: countOf(SITE_TOOL_FINDING_KINDS.BAD),
          warnings: countOf(SITE_TOOL_FINDING_KINDS.WARN),
          notes: countOf(SITE_TOOL_FINDING_KINDS.INFO),
        })}
      </p>
    </div>
  )
}
