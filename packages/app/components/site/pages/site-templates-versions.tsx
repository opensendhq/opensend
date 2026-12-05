import { SiteWindow } from '@/components/site/site-window'
import { HOMEPAGE_SEND_ADDRESS, HOMEPAGE_SEND_SENDER } from '@/constants/homepage'
import {
  SITE_TEMPLATES_DEFAULTS,
  SITE_TEMPLATES_NAME,
  SITE_TEMPLATES_PICKED_HTML,
  SITE_TEMPLATES_PICKED_SUBJECT,
  SITE_TEMPLATES_PICKED_VERSION,
  SITE_TEMPLATES_VERSIONS,
} from '@/constants/site-templates'
import { messageFilled } from '@/lib/dashboard-studio'
import { ClockCounterClockwise } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { EmailPreview } from '@repo/ui/components/email-preview'
import { RadioGroup, RadioGroupItem } from '@repo/ui/components/radio-group'

export function SiteTemplatesVersions() {
  return (
    <SiteWindow
      label={m['site.templates.versionsWindow']()}
      className="text-foreground shadow-overlay"
      title={
        <>
          <ClockCounterClockwise aria-hidden className="text-muted-foreground size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{m['site.templates.historyTitle']()}</span>
          <span className="text-muted-foreground shrink-0 text-xs font-normal">
            {SITE_TEMPLATES_NAME}
          </span>
        </>
      }
    >
      <div className="grid sm:grid-cols-[11.5rem_minmax(0,1fr)]">
        <RadioGroup
          value={String(SITE_TEMPLATES_PICKED_VERSION)}
          aria-label={m['site.templates.versionsLabel']()}
          className="content-start gap-1 border-b p-2.5 sm:border-b-0 sm:border-r"
        >
          {SITE_TEMPLATES_VERSIONS.map((row) => (
            <label key={row.version} className="flex items-start gap-2.5 rounded-lg px-1.5 py-1.5">
              <RadioGroupItem value={String(row.version)} className="mt-0.5" />
              <span className="min-w-0 flex-1">
                <span className="text-foreground flex items-center gap-2 text-[13px] font-medium">
                  {m['site.templates.versionName']({ version: row.version })}
                  {row.live ? (
                    <Badge variant="success">{m['site.templates.liveTitle']()}</Badge>
                  ) : null}
                </span>
                <span className="text-muted-foreground block text-xs">{row.published}</span>
              </span>
            </label>
          ))}
        </RadioGroup>
        <EmailPreview
          className="h-[16.5rem] p-3 sm:p-3"
          title={m['site.templates.versionPreview']()}
          subject={SITE_TEMPLATES_PICKED_SUBJECT}
          from={`${HOMEPAGE_SEND_SENDER} <${HOMEPAGE_SEND_ADDRESS}>`}
          html={messageFilled(SITE_TEMPLATES_PICKED_HTML, SITE_TEMPLATES_DEFAULTS, true)}
          subjectFallback={m['site.templates.studioNoSubject']()}
          emptyLabel={m['site.templates.studioEmpty']()}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
        <p className="text-muted-foreground min-w-0 flex-1 basis-52 text-xs leading-5">
          {m['site.templates.versionHint']()}
        </p>
        <Button type="button" size="sm">
          <ClockCounterClockwise />
          {m['site.templates.versionRestore']()}
        </Button>
      </div>
    </SiteWindow>
  )
}
