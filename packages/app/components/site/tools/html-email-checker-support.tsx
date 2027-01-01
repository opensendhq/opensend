import {
  HTML_CHECKER_SUPPORT_CLASSES,
  HTML_CHECKER_SUPPORT_ICONS,
  HTML_CHECKER_SUPPORT_LABELS,
} from '@/constants/site-tool-html-email-checker'
import type { HtmlCheckerSupportProps } from '@/types/interfaces/site-tool-html-email-checker'
import { cn } from '@repo/ui/lib/utils'

export function HtmlEmailCheckerSupport({ support }: HtmlCheckerSupportProps) {
  const Mark = HTML_CHECKER_SUPPORT_ICONS[support]

  return (
    <span className="text-foreground inline-flex items-center gap-1.5 whitespace-nowrap">
      <Mark
        weight="fill"
        className={cn('size-3.5 shrink-0', HTML_CHECKER_SUPPORT_CLASSES[support])}
      />
      {HTML_CHECKER_SUPPORT_LABELS[support]()}
    </span>
  )
}
