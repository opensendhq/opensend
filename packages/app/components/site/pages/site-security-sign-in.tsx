import {
  SITE_SECURITY_CODE,
  SITE_SECURITY_CODE_FACTS,
  SITE_SECURITY_CODE_SPEED,
} from '@/constants/site-security'
import {
  DASHBOARD_SIGN_IN_PROVIDERS,
  DASHBOARD_SIGN_IN_RULE_CLASS,
} from '@/constants/dashboard-sign-in'
import { SiteSecurityRequest } from '@/components/site/pages/site-security-request'
import { OtpCodeInput } from '@repo/ui/components/otp-code-input'
import { ProviderMark } from '@repo/ui/components/provider-mark'
import { PropertyList } from '@repo/ui/components/property-list'
import { HOMEPAGE_RESPONSE_STATUS } from '@/constants/homepage'
import { HTTP_METHODS } from '@repo/ui/constants/http-methods'
import { useTypedCount } from '@repo/ui/hooks/use-typed-count'
import { SiteWindow } from '@/components/site/site-window'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Badge } from '@repo/ui/components/badge'
import { SignIn } from '@phosphor-icons/react'
import { useInView } from 'motion/react'
import { useRef } from 'react'

export function SiteSecuritySignIn() {
  const figure = useRef<HTMLDivElement>(null)
  const seen = useInView(figure, { once: true, amount: 0.3 })
  const typed = useTypedCount(SITE_SECURITY_CODE.length, seen, SITE_SECURITY_CODE_SPEED)
  const done = typed >= SITE_SECURITY_CODE.length

  return (
    <div ref={figure} className="min-w-0">
      <SiteWindow
        label={m['site.security.signInWindow']()}
        title={
          <>
            <SignIn aria-hidden className="text-muted-foreground size-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate">{m['site.security.signInTitle']()}</span>
            <Badge variant={done ? TIMELINE_TONES.SUCCESS : TIMELINE_TONES.INFO}>
              {done ? m['site.security.signInDone']() : m['site.security.signInSent']()}
            </Badge>
          </>
        }
      >
        <div className="grid gap-4 p-5">
          <div className="grid gap-2 sm:grid-cols-2">
            {DASHBOARD_SIGN_IN_PROVIDERS.map((entry) => (
              <Button key={entry.id} type="button" variant="outline">
                <ProviderMark provider={entry.id} />
                {entry.label()}
              </Button>
            ))}
          </div>
          <div aria-hidden className="text-muted-foreground flex items-center gap-3 text-xs">
            <span className={DASHBOARD_SIGN_IN_RULE_CLASS} />
            {m['site.security.signInOr']()}
            <span className={DASHBOARD_SIGN_IN_RULE_CLASS} />
          </div>
          <OtpCodeInput
            value={SITE_SECURITY_CODE.slice(0, typed)}
            onChange={() => undefined}
            label={m['site.security.signInCode']()}
          />
          <PropertyList columns={2} className="gap-y-4" items={SITE_SECURITY_CODE_FACTS()} />
        </div>
        <SiteSecurityRequest
          method={HTTP_METHODS.POST}
          path={API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE}
          status={HOMEPAGE_RESPONSE_STATUS}
          tone={TIMELINE_TONES.SUCCESS}
        />
      </SiteWindow>
    </div>
  )
}
