import {
  SITE_AUDIENCES_LEAVE_ADDRESS,
  SITE_AUDIENCES_LEAVE_BODY_CLASS,
  SITE_AUDIENCES_LEAVE_MS,
  SITE_AUDIENCES_LEAVE_ORDER,
  SITE_AUDIENCES_LEAVE_STEPS,
  SITE_AUDIENCES_LEAVE_TEXT_CLASS,
  SITE_AUDIENCES_LEAVE_TITLE_CLASS,
  SITE_AUDIENCES_PUBLIC_TOPICS,
} from '@/constants/site-audiences'
import {
  DASHBOARD_PREFERENCES_ALL,
  DASHBOARD_PREFERENCES_MESSAGE,
  DASHBOARD_PREFERENCES_SAVE,
  DASHBOARD_PREFERENCES_TITLE,
  DASHBOARD_UNSUBSCRIBE_ASK_MESSAGE,
  DASHBOARD_UNSUBSCRIBE_ASK_TITLE,
  DASHBOARD_UNSUBSCRIBE_LABEL,
} from '@repo/api/constants/dashboard-broadcasts'
import { DASHBOARD_UNSUBSCRIBE_PAGE } from '@repo/api/constants/dashboard-defaults'
import { m } from '@repo/messages/paraglide/messages'
import { BrowserFrame } from '@repo/ui/components/browser-frame'
import { Button } from '@repo/ui/components/button'
import { Checkbox } from '@repo/ui/components/checkbox'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { useStillMotion } from '@repo/ui/hooks/use-still-motion'
import { useRef } from 'react'

export function SiteAudiencesLeave() {
  const figure = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(figure)
  const still = useStillMotion()
  const turn = useCycle(SITE_AUDIENCES_LEAVE_ORDER.length, SITE_AUDIENCES_LEAVE_MS, alive)
  const step =
    SITE_AUDIENCES_LEAVE_ORDER[still ? SITE_AUDIENCES_LEAVE_ORDER.length - 1 : turn] ??
    SITE_AUDIENCES_LEAVE_STEPS.ASK

  return (
    <div ref={figure} role="img" aria-label={m['site.audiences.leaveWindow']()}>
      <BrowserFrame
        address={SITE_AUDIENCES_LEAVE_ADDRESS}
        className="text-foreground"
        bodyClassName={SITE_AUDIENCES_LEAVE_BODY_CLASS}
      >
        <div inert className="w-full max-w-[22rem] select-none">
          {step === SITE_AUDIENCES_LEAVE_STEPS.ASK ? (
            <div className="grid justify-items-center text-center">
              <p className={SITE_AUDIENCES_LEAVE_TITLE_CLASS}>{DASHBOARD_UNSUBSCRIBE_ASK_TITLE}</p>
              <p className={SITE_AUDIENCES_LEAVE_TEXT_CLASS}>{DASHBOARD_UNSUBSCRIBE_ASK_MESSAGE}</p>
              <Button type="button" size="sm" className="mt-5">
                {DASHBOARD_UNSUBSCRIBE_LABEL}
              </Button>
            </div>
          ) : null}
          {step === SITE_AUDIENCES_LEAVE_STEPS.DONE ? (
            <div className="text-center">
              <p className={SITE_AUDIENCES_LEAVE_TITLE_CLASS}>{DASHBOARD_UNSUBSCRIBE_PAGE.title}</p>
              <p className={SITE_AUDIENCES_LEAVE_TEXT_CLASS}>{DASHBOARD_UNSUBSCRIBE_PAGE.message}</p>
            </div>
          ) : null}
          {step === SITE_AUDIENCES_LEAVE_STEPS.TOPICS ? (
            <div>
              <p className={SITE_AUDIENCES_LEAVE_TITLE_CLASS}>{DASHBOARD_PREFERENCES_TITLE}</p>
              <p className={SITE_AUDIENCES_LEAVE_TEXT_CLASS}>{DASHBOARD_PREFERENCES_MESSAGE}</p>
              <ul className="mt-5 divide-y border-y">
                {SITE_AUDIENCES_PUBLIC_TOPICS.map((topic) => (
                  <li key={topic.id} className="flex items-start gap-3 py-3">
                    <Checkbox checked={topic.on} aria-label={topic.name} className="mt-0.5" />
                    <span className="min-w-0">
                      <span className="text-foreground block text-sm font-medium">
                        {topic.name}
                      </span>
                      <span className="text-muted-foreground block text-[13px] leading-[18px]">
                        {topic.description}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button type="button" size="sm">
                  {DASHBOARD_PREFERENCES_SAVE}
                </Button>
                <Button type="button" size="sm" variant="outline">
                  {DASHBOARD_PREFERENCES_ALL}
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </BrowserFrame>
    </div>
  )
}
