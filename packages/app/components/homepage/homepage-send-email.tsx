import { HOMEPAGE_SEND_RECIPIENT, HOMEPAGE_SEND_SENDER } from '@/constants/homepage'
import type { HomepageSendEmailProps } from '@/types/interfaces/homepage-send'
import { m } from '@repo/messages/paraglide/messages'

export function HomepageSendEmail({ letter }: HomepageSendEmailProps) {
  return (
    <div className="shadow-overlay rounded-xl bg-white p-4 text-left ring-1 ring-black/5">
      <div className="flex items-start gap-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-black/85 text-[13px] font-semibold leading-none text-white">
          {HOMEPAGE_SEND_SENDER.charAt(0)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold leading-5 text-black/85">
            {HOMEPAGE_SEND_SENDER}
          </p>
          <p className="truncate text-xs leading-4 text-black/50">
            {m['homepage.send.to']({ address: HOMEPAGE_SEND_RECIPIENT })}
          </p>
        </div>
        <p className="shrink-0 text-xs leading-5 text-black/45">{letter.when()}</p>
      </div>
      <p className="mt-3.5 truncate text-[15px] font-semibold leading-6 tracking-[-0.01em] text-black/90">
        {letter.subject}
      </p>
      <p className="mt-0.5 flex min-w-0 gap-1.5 text-[13px] leading-5 text-black/60">
        <span className="truncate">{letter.text}</span>
        {letter.foot ? (
          <span className="shrink-0 underline underline-offset-2">{letter.foot()}</span>
        ) : null}
      </p>
      {letter.note ? (
        <p className="mt-2.5 border-t border-black/10 pt-2 text-xs leading-4 text-black/45">
          {letter.note()}
        </p>
      ) : null}
    </div>
  )
}
