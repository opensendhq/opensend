import { SITE_CONTACT_MAIL_SCHEME, SITE_CONTACT_NOTE_CLASS } from '@/constants/site-contact-form'
import type { SiteContactOffProps } from '@/types/interfaces/site-contact-form'
import { SITE_ISSUES_URL } from '@/constants/site-repository-paths'
import { EASED_UNDERLINE_CLASS } from '@repo/ui/constants/ui'
import { PlugsConnected } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'

export function SiteContactOff({ address }: SiteContactOffProps) {
  return (
    <div role="status" className={SITE_CONTACT_NOTE_CLASS}>
      <p className="text-warning-text flex items-center gap-1.5">
        <PlugsConnected aria-hidden className="size-3.5 shrink-0" />
        <span>
          <span className="font-medium">{m['site.contactForm.offTitle']()}</span>{' '}
          {m['site.contactForm.offLine']()}
        </span>
      </p>
      {address ? (
        <a
          href={`${SITE_CONTACT_MAIL_SCHEME}${address}`}
          className={cn(EASED_UNDERLINE_CLASS, 'hover:text-foreground justify-self-start')}
        >
          {m['site.contactForm.offWrite']({ email: address })}
        </a>
      ) : (
        <a
          href={SITE_ISSUES_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(EASED_UNDERLINE_CLASS, 'hover:text-foreground justify-self-start')}
        >
          {m['site.contactForm.offIssues']()}
        </a>
      )}
    </div>
  )
}
