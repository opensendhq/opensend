import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DASHBOARD_EMAIL_HTML } from '@/constants/dashboard'
import { BrowserFrame } from '@repo/ui/components/browser-frame'
import { EmailBodyFrame } from '@repo/ui/components/email-body-frame'

export function DesignSystemFrames() {
  return (
    <DesignSystemExample
      title="Frames"
      uses={['email-body-frame', 'browser-frame']}
      note="<EmailBodyFrame html title> draws a message in a locked frame · <BrowserFrame address caption>"
      className="bg-background"
      bodyClassName="grid items-start gap-4 p-4 lg:grid-cols-2"
    >
      <EmailBodyFrame
        html={DASHBOARD_EMAIL_HTML}
        title="Confirm your new address"
        className="rounded-surface border"
      />
      <BrowserFrame
        address="mail.example.com/unsubscribe"
        caption="A hosted page, shown the way a recipient gets it."
        bodyClassName="flex min-h-64 flex-col items-center justify-center gap-2 bg-white p-8 text-center text-[#111113]"
      >
        <p className="text-lg font-semibold">You are unsubscribed</p>
        <p className="max-w-xs text-sm leading-6 text-[#60646c]">
          You will not get any more emails from this list.
        </p>
      </BrowserFrame>
    </DesignSystemExample>
  )
}
