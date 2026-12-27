import { HOMEPAGE_HOSTING_CHIP_CLASS, HOMEPAGE_HOSTING_HOSTS } from '@/constants/homepage-hosting'
import type { HomepageHostChipsProps } from '@/types/interfaces/homepage'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { HOMEPAGE_STACK_BRANDS } from '@/constants/homepage-brands'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'

export function HomepageHostChips({ className }: HomepageHostChipsProps) {
  return (
    <ul className={cn('flex flex-wrap items-center gap-x-2.5 gap-y-2', className)}>
      {HOMEPAGE_HOSTING_HOSTS.map((host) => (
        <li key={host.id} className={HOMEPAGE_HOSTING_CHIP_CLASS}>
          <LanguageMark language={host.id} brands={HOMEPAGE_STACK_BRANDS} className="size-3.5" />
          {host.name}
        </li>
      ))}
      <li className="text-[13px] leading-5 opacity-75">{m['homepage.selfHost.bootAny']()}</li>
    </ul>
  )
}
