import type { SiteContactSentProps } from '@/types/interfaces/site-contact-form'
import { CheckCircle, PencilSimpleLine } from '@phosphor-icons/react'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { EMPTY_SLOT_SIZES } from '@repo/ui/constants/ui'
import { m } from '@repo/messages/paraglide/messages'

export function SiteContactSent({ address, onAgain }: SiteContactSentProps) {
  return (
    <div role="status" aria-live="polite">
      <EmptySlot
        icon={CheckCircle}
        size={EMPTY_SLOT_SIZES.COMPACT}
        title={m['site.contactForm.sentTitle']()}
        description={m['site.contactForm.sentLine']({ email: address })}
        action={{
          label: m['site.contactForm.again'](),
          icon: PencilSimpleLine,
          onClick: onAgain,
        }}
        className="py-14"
      />
    </div>
  )
}
