import {
  EML_VIEWER_ACTIONS,
  EML_VIEWER_ERROR_TEXTS,
  EML_VIEWER_NO_TEXT,
} from '@/constants/site-tool-eml-viewer'
import type { EmlViewerStateProps } from '@/types/interfaces/site-tool-eml-viewer'
import { EmlViewerBack } from '@/components/site/tools/eml-viewer-back'
import { SiteToolFindings } from '@/components/site/site-tool-findings'
import { SITE_TOOL_IDS, siteToolPath } from '@/constants/site-tools'
import { EML_FINDING_TEXTS } from '@/constants/eml-finding-texts'
import { PropertyList } from '@repo/ui/components/property-list'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { MoreLink } from '@repo/ui/components/more-link'
import { EnvelopeSimple } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import type { EmlFindingId } from '@/types/types/eml'
import { emlProperties } from '@/lib/eml-viewer'
import { EML_ERRORS } from '@/constants/eml'

const actionOf = (id: EmlFindingId) => {
  const action = EML_VIEWER_ACTIONS.get(id)
  return action ? <MoreLink to={siteToolPath(action.tool)}>{action.label()}</MoreLink> : null
}

export function EmlViewerAnswer({ state }: EmlViewerStateProps) {
  const { report, error, findings, trail, onBack } = state
  const slot = error ? EML_VIEWER_ERROR_TEXTS[error] : EML_VIEWER_NO_TEXT
  const inner = trail.at(-1)

  return (
    <>
      {inner ? (
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
          <EmlViewerBack onBack={onBack} />
          <p className="text-muted-foreground min-w-0 text-[13px] leading-5 [overflow-wrap:anywhere]">
            {m['site.tools.emlViewer.inside']({ name: inner.name })}
          </p>
        </div>
      ) : null}
      <div aria-live="polite" className="flex min-w-0 flex-col gap-4">
        {report ? (
          <>
            <h3 className="text-foreground text-lg leading-7 font-medium [overflow-wrap:anywhere]">
              {report.message.subject || m['site.tools.emlViewer.noSubject']()}
            </h3>
            <PropertyList items={emlProperties(report.message)} columns={1} />
          </>
        ) : (
          <>
            <EmptySlot icon={EnvelopeSimple} title={slot.title()} description={slot.line()} />
            {error === EML_ERRORS.HTML ? (
              <MoreLink to={siteToolPath(SITE_TOOL_IDS.HTML_EMAIL_CHECKER)} className="self-center">
                {m['site.tools.emlViewer.errors.htmlAction']()}
              </MoreLink>
            ) : null}
          </>
        )}
      </div>
      {report ? (
        <div className="border-t pt-5">
          <SiteToolFindings
            items={findings.map(({ id, kind, values }) => ({
              id,
              kind,
              title: EML_FINDING_TEXTS[id].title(values),
              line: EML_FINDING_TEXTS[id].line?.(values),
              action: actionOf(id),
            }))}
          />
        </div>
      ) : null}
    </>
  )
}
