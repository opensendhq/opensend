import { HomepageStars } from '@/components/homepage/homepage-stars'
import { useHomepageStars } from '@/hooks/use-homepage-stars'
import { homepageStarsLabel } from '@/lib/homepage-stars'
import { PRODUCT_NAME, PRODUCT_REPOSITORY_URL } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import { COMPANY_ICONS } from '@repo/ui/constants/company-icons'
import { TONE_TAG_LINK_CLASS, TONE_TAG_SIZES } from '@repo/ui/constants/tones'

export function HomepageSourceTag() {
  const count = useHomepageStars()
  const spoken = m['homepage.github.stars']({
    product: PRODUCT_NAME,
    count: homepageStarsLabel(count),
  })

  return (
    <a
      href={PRODUCT_REPOSITORY_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${m['homepage.hero.badgeLead']()} ${m['homepage.hero.badgeRest']()}, ${spoken}`}
      className={TONE_TAG_LINK_CLASS}
    >
      <ToneTag icon={BRAND_ICONS.GITHUB} size={TONE_TAG_SIZES.AUTO}>
        <span className="flex items-center gap-1.5">
          {m['homepage.hero.badgeLead']()}{' '}
          <span className="flex items-center gap-[3px]">
            <COMPANY_ICONS.RESEND aria-hidden className="size-3.5 shrink-0 sm:size-4" />
            {m['homepage.hero.badgeRest']()}
          </span>
        </span>
        <HomepageStars className="border-foreground/15 text-muted-foreground ml-1 border-l pl-2 font-medium max-[21.875rem]:hidden sm:ml-2.5 sm:pl-2.5" />
      </ToneTag>
    </a>
  )
}
