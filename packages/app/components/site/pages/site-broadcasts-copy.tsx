import { HOMEPAGE_FIGURE_TITLE_CLASS } from '@/constants/homepage'
import {
  SITE_BROADCASTS_COLUMN_CLASS,
  SITE_BROADCASTS_EDITOR_CLASS,
  SITE_BROADCASTS_FROM,
  SITE_BROADCASTS_HTML,
  SITE_BROADCASTS_PREVIEW_CLASS,
  SITE_BROADCASTS_READER_IDS,
  SITE_BROADCASTS_READER_MS,
  SITE_BROADCASTS_READER_ORDER,
  SITE_BROADCASTS_READER_TABS,
  SITE_BROADCASTS_READERS,
  SITE_BROADCASTS_STAGE_CLASS,
  SITE_BROADCASTS_SUBJECT,
} from '@/constants/site-broadcasts'
import { siteBroadcastsCopy, siteBroadcastsSubject } from '@/lib/site-broadcasts'
import type { SiteBroadcastsReader } from '@/types/types/site-broadcasts'
import { m } from '@repo/messages/paraglide/messages'
import { CodeEditor } from '@repo/ui/components/code-editor'
import { EmailPreview } from '@repo/ui/components/email-preview'
import { FigureStage } from '@repo/ui/components/figure-stage'
import { FigureTabs } from '@repo/ui/components/figure-tabs'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { useRef, useState } from 'react'

export function SiteBroadcastsCopy() {
  const stage = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(stage)
  const [edited, setEdited] = useState<string | null>(null)
  const [chosen, setChosen] = useState<SiteBroadcastsReader | null>(null)
  const turn = useCycle(
    SITE_BROADCASTS_READER_ORDER.length,
    SITE_BROADCASTS_READER_MS,
    alive && !chosen && edited === null,
  )
  const id = chosen ?? SITE_BROADCASTS_READER_ORDER[turn] ?? SITE_BROADCASTS_READER_IDS.ADA
  const reader = SITE_BROADCASTS_READERS[id]
  const html = edited ?? SITE_BROADCASTS_HTML

  return (
    <FigureStage>
      <div ref={stage} className={SITE_BROADCASTS_STAGE_CLASS}>
        <div className={SITE_BROADCASTS_COLUMN_CLASS}>
          <h3 className={HOMEPAGE_FIGURE_TITLE_CLASS}>
            <span className="text-foreground">{m['site.broadcasts.copyWriteLead']()}</span>{' '}
            {m['site.broadcasts.copyWriteRest']()}
          </h3>
          <div className="min-w-0" onFocusCapture={() => setChosen(id)}>
            <CodeEditor
              value={html}
              onValueChange={(next) => {
                setEdited(next)
                setChosen(id)
              }}
              language={CODE_LANGUAGES.TEXT}
              label={m['site.broadcasts.copyEditor']()}
              className={SITE_BROADCASTS_EDITOR_CLASS}
            />
          </div>
        </div>
        <div className={SITE_BROADCASTS_COLUMN_CLASS}>
          <h3 className={HOMEPAGE_FIGURE_TITLE_CLASS}>
            <span className="text-foreground">{m['site.broadcasts.copyReadLead']()}</span>{' '}
            {m['site.broadcasts.copyReadRest']()}
          </h3>
          <div className={SITE_BROADCASTS_PREVIEW_CLASS}>
            <FigureTabs
              items={SITE_BROADCASTS_READER_TABS()}
              value={id}
              onValueChange={setChosen}
              aria-label={m['site.broadcasts.copyReaders']()}
              className="border-b"
            />
            <EmailPreview
              className="flex-1"
              title={m['site.broadcasts.copyPreview']()}
              subject={siteBroadcastsSubject(SITE_BROADCASTS_SUBJECT, reader)}
              from={SITE_BROADCASTS_FROM}
              html={siteBroadcastsCopy(html, reader)}
              subjectFallback={m['site.broadcasts.copyNoSubject']()}
              emptyLabel={m['site.broadcasts.copyEmpty']()}
            />
            <p className="text-muted-foreground border-t px-4 py-2.5 text-xs">
              {m['site.broadcasts.copyNote']()}
            </p>
          </div>
        </div>
      </div>
    </FigureStage>
  )
}
