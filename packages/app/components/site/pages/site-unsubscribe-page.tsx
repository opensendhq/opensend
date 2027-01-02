import {
  SITE_AUDIENCES_LEAVE_ADDRESS,
  SITE_AUDIENCES_LEAVE_BODY_CLASS,
  SITE_AUDIENCES_LEAVE_FOOTER_CLASS,
  SITE_AUDIENCES_LEAVE_HIDDEN_CLASS,
  SITE_AUDIENCES_LEAVE_LAYER_CLASS,
  SITE_AUDIENCES_LEAVE_NAME_CLASS,
  SITE_AUDIENCES_LEAVE_ORDER,
  SITE_AUDIENCES_LEAVE_REASON_CLASS,
  SITE_AUDIENCES_LEAVE_STEPS,
  SITE_AUDIENCES_LEAVE_TEXT_CLASS,
  SITE_AUDIENCES_LEAVE_TITLE_CLASS,
  SITE_AUDIENCES_LEAVE_WORKSPACE,
  SITE_AUDIENCES_PUBLIC_TOPICS,
  SITE_UNSUBSCRIBE_PARTS,
} from '@/constants/site-audiences'
import type { SiteUnsubscribePageProps } from '@/types/interfaces/site-audiences'
import type { SiteUnsubscribePart } from '@/types/types/site-audiences'
import {
  DASHBOARD_PREFERENCES_ALL,
  DASHBOARD_PREFERENCES_MESSAGE,
  DASHBOARD_PREFERENCES_SAVE,
  DASHBOARD_PREFERENCES_TITLE,
  DASHBOARD_UNSUBSCRIBE_ASK_MESSAGE,
  DASHBOARD_UNSUBSCRIBE_ASK_TITLE,
  DASHBOARD_UNSUBSCRIBE_LABEL,
  DASHBOARD_UNSUBSCRIBE_REASON_QUESTION,
  DASHBOARD_UNSUBSCRIBE_REASON_SEND,
  dashboardUnsubscribeFooter,
} from '@repo/api/constants/dashboard-broadcasts'
import { DASHBOARD_UNSUBSCRIBE_PAGE } from '@repo/api/constants/dashboard-defaults'
import {
  DASHBOARD_UNSUBSCRIBE_REASON_LABELS,
  DASHBOARD_UNSUBSCRIBE_REASONS,
} from '@repo/api/constants/dashboard-people'
import { valuesOf } from '@repo/api/constants/sets'
import { BrowserFrame } from '@repo/ui/components/browser-frame'
import { Button } from '@repo/ui/components/button'
import { Checkbox } from '@repo/ui/components/checkbox'
import { RadioGroup, RadioGroupItem } from '@repo/ui/components/radio-group'
import { cn } from '@repo/ui/lib/utils'
import type { ReactNode } from 'react'

export function SiteUnsubscribePage({ step, wrap, steady }: SiteUnsubscribePageProps) {
  const part = (id: SiteUnsubscribePart, node: ReactNode) => (wrap ? wrap(id, node) : node)
  const layers = steady ? SITE_AUDIENCES_LEAVE_ORDER : [step]
  const name = DASHBOARD_UNSUBSCRIBE_PAGE.showLogo ? (
    <p className={SITE_AUDIENCES_LEAVE_NAME_CLASS}>{SITE_AUDIENCES_LEAVE_WORKSPACE}</p>
  ) : null
  const footer = (
    <p className={SITE_AUDIENCES_LEAVE_FOOTER_CLASS}>
      {dashboardUnsubscribeFooter(SITE_AUDIENCES_LEAVE_WORKSPACE)}
    </p>
  )

  return (
    <BrowserFrame
      address={SITE_AUDIENCES_LEAVE_ADDRESS}
      className="text-foreground"
      bodyClassName={SITE_AUDIENCES_LEAVE_BODY_CLASS}
    >
      <div inert data-figure="" className="grid w-full max-w-[22rem] select-none">
        {layers.map((layer) => (
          <div
            key={layer}
            className={cn(
              SITE_AUDIENCES_LEAVE_LAYER_CLASS,
              layer !== step && SITE_AUDIENCES_LEAVE_HIDDEN_CLASS,
            )}
          >
            {layer === SITE_AUDIENCES_LEAVE_STEPS.ASK ? (
              <div className="grid justify-items-center text-center">
                {name}
                <p className={SITE_AUDIENCES_LEAVE_TITLE_CLASS}>
                  {DASHBOARD_UNSUBSCRIBE_ASK_TITLE}
                </p>
                <p className={SITE_AUDIENCES_LEAVE_TEXT_CLASS}>
                  {DASHBOARD_UNSUBSCRIBE_ASK_MESSAGE}
                </p>
                <div className="mt-5">
                  {part(
                    SITE_UNSUBSCRIBE_PARTS.CONFIRM,
                    <Button type="button" size="sm" data-demo="unsubscribe-confirm">
                      {DASHBOARD_UNSUBSCRIBE_LABEL}
                    </Button>,
                  )}
                </div>
                {footer}
              </div>
            ) : null}
            {layer === SITE_AUDIENCES_LEAVE_STEPS.DONE ? (
              <div className="grid justify-items-center text-center">
                {name}
                {part(
                  SITE_UNSUBSCRIBE_PARTS.DONE,
                  <div className="text-center" data-demo="unsubscribe-done">
                    <p className={SITE_AUDIENCES_LEAVE_TITLE_CLASS}>
                      {DASHBOARD_UNSUBSCRIBE_PAGE.title}
                    </p>
                    <p className={SITE_AUDIENCES_LEAVE_TEXT_CLASS}>
                      {DASHBOARD_UNSUBSCRIBE_PAGE.message}
                    </p>
                  </div>,
                )}
                {DASHBOARD_UNSUBSCRIBE_PAGE.askReason ? (
                  <div className="mt-5 grid w-full justify-items-center gap-3">
                    {part(
                      SITE_UNSUBSCRIBE_PARTS.REASON,
                      <div className="grid w-full gap-1.5 text-left" data-demo="unsubscribe-reason">
                        <p className="text-foreground mb-0.5 text-sm font-medium">
                          {DASHBOARD_UNSUBSCRIBE_REASON_QUESTION}
                        </p>
                        <RadioGroup
                          aria-label={DASHBOARD_UNSUBSCRIBE_REASON_QUESTION}
                          className="gap-1.5"
                        >
                          {valuesOf(DASHBOARD_UNSUBSCRIBE_REASONS).map((reason) => (
                            <span key={reason} className={SITE_AUDIENCES_LEAVE_REASON_CLASS}>
                              <RadioGroupItem
                                value={reason}
                                aria-label={DASHBOARD_UNSUBSCRIBE_REASON_LABELS[reason]}
                              />
                              {DASHBOARD_UNSUBSCRIBE_REASON_LABELS[reason]}
                            </span>
                          ))}
                        </RadioGroup>
                      </div>,
                    )}
                    <Button type="button" size="sm">
                      {DASHBOARD_UNSUBSCRIBE_REASON_SEND}
                    </Button>
                  </div>
                ) : null}
                {DASHBOARD_UNSUBSCRIBE_PAGE.button ? (
                  <div className="mt-3">
                    {part(
                      SITE_UNSUBSCRIBE_PARTS.AGAIN,
                      <Button type="button" size="sm" data-demo="unsubscribe-again">
                        {DASHBOARD_UNSUBSCRIBE_PAGE.button}
                      </Button>,
                    )}
                  </div>
                ) : null}
                {footer}
              </div>
            ) : null}
            {layer === SITE_AUDIENCES_LEAVE_STEPS.TOPICS ? (
              <div>
                {name}
                <p className={SITE_AUDIENCES_LEAVE_TITLE_CLASS}>{DASHBOARD_PREFERENCES_TITLE}</p>
                <p className={SITE_AUDIENCES_LEAVE_TEXT_CLASS}>{DASHBOARD_PREFERENCES_MESSAGE}</p>
                <div className="mt-5">
                  {part(
                    SITE_UNSUBSCRIBE_PARTS.TOPICS,
                    <ul className="divide-y border-y" data-demo="unsubscribe-topics">
                      {SITE_AUDIENCES_PUBLIC_TOPICS.map((topic) => (
                        <li key={topic.id} className="flex items-start gap-3 py-3">
                          <Checkbox
                            checked={topic.on}
                            aria-label={topic.name}
                            className="mt-0.5"
                          />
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
                    </ul>,
                  )}
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Button type="button" size="sm">
                    {DASHBOARD_PREFERENCES_SAVE}
                  </Button>
                  {part(
                    SITE_UNSUBSCRIBE_PARTS.ALL,
                    <Button type="button" size="sm" variant="outline" data-demo="unsubscribe-all">
                      {DASHBOARD_PREFERENCES_ALL}
                    </Button>,
                  )}
                </div>
                {footer}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </BrowserFrame>
  )
}
