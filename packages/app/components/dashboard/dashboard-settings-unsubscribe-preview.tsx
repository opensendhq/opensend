import {
  DASHBOARD_UNSUBSCRIBE_PREVIEW_BUTTON_CLASS,
  dashboardUnsubscribePreviewAddress,
} from '@/constants/dashboard-settings-pages'
import type { DesignSystemUnsubscribePreviewProps } from '@/types/interfaces/dashboard-settings-pages'
import {
  DASHBOARD_UNSUBSCRIBE_REASON_QUESTION,
  DASHBOARD_UNSUBSCRIBE_REASON_SEND,
  dashboardUnsubscribeFooter,
} from '@repo/api/constants/dashboard-broadcasts'
import {
  DASHBOARD_UNSUBSCRIBE_REASON_LABELS,
  DASHBOARD_UNSUBSCRIBE_REASONS,
} from '@repo/api/constants/dashboard-people'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'
import { BrowserFrame } from '@repo/ui/components/browser-frame'

export function DashboardSettingsUnsubscribePreview({
  page,
  name,
  image,
}: DesignSystemUnsubscribePreviewProps) {
  return (
    <BrowserFrame
      address={dashboardUnsubscribePreviewAddress()}
      caption={m['dashboard.settingsUnsubscribePreview.whatARecipientSees']()}
      bodyClassName="flex min-h-[420px] flex-col items-center justify-center gap-5 bg-white px-8 py-10 text-center text-[#111113]"
    >
      {page.showLogo && name ? (
        <span className="flex items-center gap-2.5 text-sm font-semibold">
          {image ? (
            <img src={image} alt="" className="size-10 rounded-[10px] object-cover" />
          ) : null}
          {name}
        </span>
      ) : null}
      <div className="grid max-w-sm gap-2">
        <p className="text-xl font-semibold tracking-[-0.02em]">{page.title}</p>
        {page.message ? (
          <p className="text-sm leading-6 text-[#60646c]">{page.message}</p>
        ) : null}
      </div>
      {page.askReason ? (
        <div className="grid w-full max-w-xs justify-items-center gap-3">
          <div className="grid w-full gap-2 text-left text-sm">
            <p className="font-medium">{DASHBOARD_UNSUBSCRIBE_REASON_QUESTION}</p>
            <ul className="grid gap-1.5">
              {valuesOf(DASHBOARD_UNSUBSCRIBE_REASONS).map((reason, index) => (
                <li
                  key={reason}
                  className="flex items-center gap-2.5 rounded-lg border border-[#e0e1e6] px-3 py-2"
                  style={index === 0 ? { borderColor: page.accent } : undefined}
                >
                  <span
                    className="flex size-3.5 shrink-0 items-center justify-center rounded-full border border-[#b9bbc6]"
                    style={index === 0 ? { borderColor: page.accent } : undefined}
                  >
                    {index === 0 ? (
                      <span
                        className="size-1.5 rounded-full"
                        style={{ backgroundColor: page.accent }}
                      />
                    ) : null}
                  </span>
                  {DASHBOARD_UNSUBSCRIBE_REASON_LABELS[reason]}
                </li>
              ))}
            </ul>
          </div>
          <span
            className={DASHBOARD_UNSUBSCRIBE_PREVIEW_BUTTON_CLASS}
            style={{ backgroundColor: page.accent }}
          >
            {DASHBOARD_UNSUBSCRIBE_REASON_SEND}
          </span>
        </div>
      ) : null}
      {page.button ? (
        <span
          className={DASHBOARD_UNSUBSCRIBE_PREVIEW_BUTTON_CLASS}
          style={{ backgroundColor: page.accent }}
        >
          {page.button}
        </span>
      ) : null}
      {name ? <p className="text-xs text-[#8b8d98]">{dashboardUnsubscribeFooter(name)}</p> : null}
    </BrowserFrame>
  )
}
