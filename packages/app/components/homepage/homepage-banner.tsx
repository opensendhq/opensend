import { HomepagePanel } from '@/components/homepage/homepage-panel'
import { HomepageStars } from '@/components/homepage/homepage-stars'
import { ArrowRight } from '@phosphor-icons/react'
import { PRODUCT_NAME, PRODUCT_REPOSITORY_URL } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'

export function HomepageBanner() {
  return (
    <aside aria-label={m['homepage.banner.action']()}>
      <HomepagePanel>
        <a
          href={PRODUCT_REPOSITORY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex min-h-9 items-center justify-center gap-2 px-4 py-1.5 text-[13px] leading-5 text-white no-underline outline-none focus-visible:underline"
        >
          <BRAND_ICONS.GITHUB aria-hidden className="size-4 shrink-0" />
          <span className="text-white/80 max-sm:hidden">
            {m['homepage.banner.lead']({ product: PRODUCT_NAME })}
          </span>
          <span className="font-medium">{m['homepage.banner.action']()}</span>
          <HomepageStars className="border-l border-white/30 pl-2 text-white/90" />
          <ArrowRight
            aria-hidden
            className="size-3.5 shrink-0 transition-transform motion-safe:group-hover:translate-x-0.5"
          />
        </a>
      </HomepagePanel>
    </aside>
  )
}
