import { DESIGN_SYSTEM_UNSUBSCRIBE_REASONS } from '@/constants/dashboard-settings-pages'
import type { DesignSystemUnsubscribePreviewProps } from '@/types/interfaces/dashboard-settings-pages'
import { BrowserFrame } from '@repo/ui/components/browser-frame'
import { ProductMark } from '@repo/ui/components/product-mark'

export function DashboardSettingsUnsubscribePreview({ page }: DesignSystemUnsubscribePreviewProps) {
  return (
    <BrowserFrame
      address="mail.example.com/unsubscribe"
      caption="What a recipient sees after clicking unsubscribe. It changes as you type."
      bodyClassName="flex min-h-[420px] flex-col items-center justify-center gap-5 bg-white px-8 py-10 text-center text-[#111113]"
    >
        {page.showLogo ? (
          <span
            className="flex size-11 items-center justify-center rounded-xl text-white"
            style={{ backgroundColor: page.accent }}
          >
            <ProductMark className="h-5" />
          </span>
        ) : null}
        <div className="grid max-w-sm gap-2">
          <p className="text-xl font-semibold tracking-[-0.02em]">{page.title}</p>
          <p className="text-sm leading-6 text-[#60646c]">{page.message}</p>
        </div>
        {page.askReason ? (
          <ul className="grid w-full max-w-xs gap-1.5 text-left text-sm">
            {DESIGN_SYSTEM_UNSUBSCRIBE_REASONS.map((reason, index) => (
              <li
                key={reason}
                className="flex items-center gap-2.5 rounded-lg border border-[#e0e1e6] px-3 py-2"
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
                {reason}
              </li>
            ))}
          </ul>
        ) : null}
        <span
          className="inline-flex h-9 items-center rounded-lg px-4 text-sm font-medium text-white"
          style={{ backgroundColor: page.accent }}
        >
          {page.button}
        </span>
        <p className="text-xs text-[#8b8d98]">Sent by Acme Mail, 1 Example Street</p>
    </BrowserFrame>
  )
}
