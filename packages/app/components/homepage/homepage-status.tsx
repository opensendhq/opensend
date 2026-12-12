import { HOMEPAGE_FOOTER_LINK_CLASS, HOMEPAGE_STATUS_NOTES } from '@/constants/homepage'
import { useHomepageStatus } from '@/hooks/use-homepage-status'
import type { HomepageStatusProps } from '@/types/interfaces/homepage'
import { m } from '@repo/messages/paraglide/messages'
import { StatusDot } from '@repo/ui/components/status-dot'
import { Tooltip, TooltipContent, TooltipTrigger } from '@repo/ui/components/tooltip'
import { STATUS_PILL_CLASS } from '@repo/ui/constants/status'
import { FEATURE_TONES, STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { TOOLTIP_LOOKS } from '@repo/ui/constants/ui'
import { statusPageHref, statusPageIsOutside } from '@repo/ui/lib/site-urls'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function HomepageStatus({ plain = false }: HomepageStatusProps) {
  const status = useHomepageStatus()
  const note = status.note ?? HOMEPAGE_STATUS_NOTES[status.kind]
  const className = plain
    ? cn(HOMEPAGE_FOOTER_LINK_CLASS, 'gap-2')
    : cn(STATUS_PILL_CLASS, 'bg-card backdrop-blur-none')
  const face = plain ? (
    <>
      <StatusDot status={status} square />
      {m['homepage.footer.status']()}
      <span className="sr-only">{status.label()}</span>
    </>
  ) : (
    <>
      <StatusDot status={status} />
      {status.label()}
    </>
  )
  const link = statusPageIsOutside() ? (
    <a href={statusPageHref()} className={className}>
      {face}
    </a>
  ) : (
    <Link to={statusPageHref()} className={className}>
      {face}
    </Link>
  )

  if (!plain || !note) return link

  return (
    <Tooltip delayDuration={0}>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent
        variant={TOOLTIP_LOOKS.EDGE}
        data-tone={FEATURE_TONES.NEUTRAL}
        side="top"
        align="end"
      >
        <p className={cn(STRIP_LABEL_CLASS, 'flex items-center gap-2 border-b px-3 py-2.5')}>
          <StatusDot status={status} square />
          {note.word()}
        </p>
        <p className="px-3 pb-3 pt-2.5">
          <span className="text-foreground block font-medium">{status.label()}</span>
          <span className="text-muted-foreground mt-0.5 block">{note.line()}</span>
        </p>
      </TooltipContent>
    </Tooltip>
  )
}
