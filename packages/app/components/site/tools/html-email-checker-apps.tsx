import { HtmlEmailCheckerPlaces } from '@/components/site/tools/html-email-checker-places'
import { HtmlEmailCheckerSupport } from '@/components/site/tools/html-email-checker-support'
import { HtmlEmailCheckerTested } from '@/components/site/tools/html-email-checker-tested'
import {
  EMAIL_CLIENT_ORDER,
  EMAIL_FEATURES,
  GMAIL_CSS_DAY,
} from '@/constants/html-email-support'
import { HTML_CHECKER_CODE_CLASS } from '@/constants/site-tool-html-email-checker'
import { dashboardLongDay } from '@/lib/dashboard-format'
import { htmlCheckerAppsHead } from '@/lib/html-checker'
import type { HtmlCheckerAppsProps } from '@/types/interfaces/site-tool-html-email-checker'
import { CheckCircle } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'

export function HtmlEmailCheckerApps({ uses, onShow }: HtmlCheckerAppsProps) {
  const cellOf = (value: string, column: number, row: number) => {
    const use = uses[row]
    const client = EMAIL_CLIENT_ORDER[column - 1]
    if (!use) return value
    if (client) return <HtmlEmailCheckerSupport support={use.feature.support[client]} />
    if (column > EMAIL_CLIENT_ORDER.length + 1) {
      return <HtmlEmailCheckerTested id={use.feature.id} day={use.feature.tested} />
    }
    if (column > 0) return value
    return (
      <div className="grid gap-2">
        <code className={HTML_CHECKER_CODE_CLASS}>{value}</code>
        <HtmlEmailCheckerPlaces places={use.places} onShow={onShow} />
      </div>
    )
  }

  if (uses.length === 0) {
    return (
      <EmptySlot
        icon={CheckCircle}
        title={m['site.tools.htmlEmailChecker.apps.emptyTitle']()}
        description={m['site.tools.htmlEmailChecker.apps.emptyLine']({
          count: EMAIL_FEATURES.length,
        })}
      />
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="text-muted-foreground min-w-0">
        <ResponsiveTable
          label={m['site.tools.htmlEmailChecker.apps.label']()}
          head={[
            ...htmlCheckerAppsHead(m['site.tools.htmlEmailChecker.apps.feature']()),
            m['site.tools.htmlEmailChecker.apps.advice'](),
            m['site.tools.htmlEmailChecker.apps.tested'](),
          ]}
          rows={uses.map(({ feature }) => [
            feature.name,
            ...EMAIL_CLIENT_ORDER.map((client) => feature.support[client]),
            feature.advice(),
            feature.tested,
          ])}
          cell={cellOf}
        />
      </div>
      <p className="text-muted-foreground text-[13px] leading-5">
        {m['site.tools.htmlEmailChecker.apps.note']({ day: dashboardLongDay(GMAIL_CSS_DAY) })}
      </p>
    </div>
  )
}
