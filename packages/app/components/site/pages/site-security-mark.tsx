import type { SiteSecurityMarkProps } from '@/types/interfaces/site-security'
import { Check, Minus } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export function SiteSecurityMark({ held }: SiteSecurityMarkProps) {
  return held ? (
    <>
      <Check aria-hidden weight="bold" className="text-foreground size-4" />
      <span className="sr-only">{m['site.security.held']()}</span>
    </>
  ) : (
    <>
      <Minus aria-hidden className="text-gray-8 size-4" />
      <span className="sr-only">{m['site.security.notHeld']()}</span>
    </>
  )
}
