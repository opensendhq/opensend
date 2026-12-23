import { SiteTemplatesVariables } from '@/components/site/pages/site-templates-variables'
import {
  HOMEPAGE_SEND_ADDRESS,
  HOMEPAGE_SEND_SENDER,
  HOMEPAGE_TEMPLATE_BASE,
  HOMEPAGE_TEMPLATE_CHARS_PER_SECOND,
  HOMEPAGE_TEMPLATE_PREVIEW_STEP,
  HOMEPAGE_TEMPLATE_SUBJECT,
  HOMEPAGE_TEMPLATE_TAIL,
} from '@/constants/homepage'
import {
  SITE_TEMPLATES_DEFAULTS,
  SITE_TEMPLATES_NAME,
  SITE_TEMPLATES_PUBLISHED,
} from '@/constants/site-templates'
import { messageFilled, messageVariables } from '@/lib/dashboard-studio'
import { Layout, RocketLaunch } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { CodeEditor } from '@repo/ui/components/code-editor'
import { EmailPreview } from '@repo/ui/components/email-preview'
import { StudioPane } from '@repo/ui/components/shell/studio-pane'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { useTypedCount } from '@repo/ui/hooks/use-typed-count'
import { cn } from '@repo/ui/lib/utils'
import { useInView } from 'motion/react'
import { useRef, useState } from 'react'

export function SiteTemplatesStudio() {
  const editor = useRef<HTMLDivElement>(null)
  const seen = useInView(editor, { once: true, amount: 0.4 })
  const [edited, setEdited] = useState<string | null>(null)
  const [defaults, setDefaults] = useState(SITE_TEMPLATES_DEFAULTS)
  const [published, setPublished] = useState(SITE_TEMPLATES_PUBLISHED)
  const typed = useTypedCount(
    HOMEPAGE_TEMPLATE_TAIL.length,
    seen && edited === null,
    HOMEPAGE_TEMPLATE_CHARS_PER_SECOND,
  )
  const settled = typed >= HOMEPAGE_TEMPLATE_TAIL.length
  const drawn = settled ? typed : typed - (typed % HOMEPAGE_TEMPLATE_PREVIEW_STEP)
  const html = edited ?? `${HOMEPAGE_TEMPLATE_BASE}${HOMEPAGE_TEMPLATE_TAIL.slice(0, typed)}`
  const shown = edited ?? `${HOMEPAGE_TEMPLATE_BASE}${HOMEPAGE_TEMPLATE_TAIL.slice(0, drawn)}`
  const names = messageVariables(HOMEPAGE_TEMPLATE_SUBJECT, html)
  const changed =
    html !== published.html ||
    names.some((name) => (defaults[name] ?? '') !== (published.defaults[name] ?? ''))

  return (
    <div
      role="group"
      aria-label={m['site.templates.studioLabel']()}
      className="bg-card shadow-overlay overflow-hidden rounded-t-xl border border-b-0"
    >
      <div className="flex min-h-12 flex-wrap items-center gap-x-2.5 gap-y-2 border-b px-4 py-2">
        <Layout aria-hidden className="text-muted-foreground size-4 shrink-0" />
        <p className="text-foreground min-w-0 truncate text-[13.5px] font-medium">
          {SITE_TEMPLATES_NAME}
        </p>
        <Badge variant="success">{m['homepage.templates.published']()}</Badge>
        <Badge variant="warning" className={cn('whitespace-nowrap', changed ? null : 'invisible')}>
          {m['homepage.templates.changed']()}
        </Badge>
        <p aria-live="polite" className="text-muted-foreground ml-auto text-xs tabular-nums">
          {m['site.templates.studioLive']({ version: published.version })}
        </p>
        <Button
          type="button"
          size="sm"
          disabled={!changed}
          onClick={() => setPublished({ html, defaults, version: published.version + 1 })}
        >
          <RocketLaunch />
          {m['site.templates.studioPublish']()}
        </Button>
      </div>
      <div className="bg-border grid gap-px lg:h-[32rem] lg:grid-cols-2">
        <StudioPane
          title={m['site.templates.studioMessage']()}
          className="bg-card"
          bodyClassName="flex flex-col"
        >
          <div ref={editor} className="flex min-h-0 flex-1 flex-col">
            <CodeEditor
              value={html}
              onValueChange={setEdited}
              language={CODE_LANGUAGES.TEXT}
              label={m['homepage.templates.editorLabel']()}
              className="bg-card h-[17rem] lg:h-auto lg:min-h-0 lg:flex-1"
            />
          </div>
        </StudioPane>
        <StudioPane
          title={m['site.templates.studioPreview']()}
          className="bg-card"
          bodyClassName="flex flex-col"
        >
          <EmailPreview
            className="h-[19rem] lg:h-auto lg:flex-1"
            title={m['homepage.templates.previewTitle']()}
            subject={messageFilled(HOMEPAGE_TEMPLATE_SUBJECT, defaults, false)}
            from={`${HOMEPAGE_SEND_SENDER} <${HOMEPAGE_SEND_ADDRESS}>`}
            html={messageFilled(shown, defaults, true)}
            subjectFallback={m['site.templates.studioNoSubject']()}
            emptyLabel={m['site.templates.studioEmpty']()}
          />
          <SiteTemplatesVariables names={names} defaults={defaults} onChange={setDefaults} />
        </StudioPane>
      </div>
    </div>
  )
}
