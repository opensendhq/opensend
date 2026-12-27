import {
  SITE_SECURITY_NAME_SPEED,
  SITE_SECURITY_WORKSPACE,
  siteSecurityRefusal,
} from '@/constants/site-security'
import { ConfirmDestructiveWord } from '@repo/ui/components/confirm-destructive/confirm-destructive-word'
import { SiteSecurityRequest } from '@/components/site/pages/site-security-request'
import { HTTP_METHODS } from '@repo/ui/constants/http-methods'
import { useTypedCount } from '@repo/ui/hooks/use-typed-count'
import { SiteWindow } from '@/components/site/site-window'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Badge } from '@repo/ui/components/badge'
import { Warning } from '@phosphor-icons/react'
import { useInView } from 'motion/react'
import { useRef } from 'react'

export function SiteSecurityClose() {
  const figure = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const seen = useInView(figure, { once: true, amount: 0.4 })
  const typed = useTypedCount(SITE_SECURITY_WORKSPACE.length, seen, SITE_SECURITY_NAME_SPEED)
  const armed = typed >= SITE_SECURITY_WORKSPACE.length
  const refusal = siteSecurityRefusal()

  return (
    <div ref={figure} className="min-w-0">
      <SiteWindow
        label={m['site.security.closeWindow']()}
        className="text-foreground shadow-overlay"
        title={
          <>
            <Warning aria-hidden className="text-muted-foreground size-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate">{m['site.security.closeTitle']()}</span>
            <Badge variant={TIMELINE_TONES.NEUTRAL}>{m['site.security.closeBadge']()}</Badge>
          </>
        }
      >
        <div className="grid gap-4 p-5">
          <ConfirmDestructiveWord
            confirmWord={SITE_SECURITY_WORKSPACE}
            busy={false}
            spaced={false}
            inputRef={field}
            typed={SITE_SECURITY_WORKSPACE.slice(0, typed)}
            setTyped={() => undefined}
            copied={false}
            copy={() => undefined}
            mismatch={false}
          />
          <div className="flex justify-end">
            <Button type="button" variant="destructive" disabled={!armed}>
              {m['site.security.closeAction']()}
            </Button>
          </div>
        </div>
        {refusal ? (
          <SiteSecurityRequest
            label={m['site.security.closeKey']()}
            method={HTTP_METHODS.DELETE}
            path={API_PATHS.DASHBOARD_WORKSPACE}
            status={refusal.status}
            tone={TIMELINE_TONES.DANGER}
            code={refusal.code}
          />
        ) : null}
      </SiteWindow>
    </div>
  )
}
