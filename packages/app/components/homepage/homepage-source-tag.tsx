import { HomepageStars } from '@/components/homepage/homepage-stars'
import { useHomepageStars } from '@/hooks/use-homepage-stars'
import { homepageStarsLabel } from '@/lib/homepage-stars'
import { PRODUCT_NAME, PRODUCT_REPOSITORY_URL } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { ResendIcon } from '@repo/ui/components/resend-icon'
import { ToneTag } from '@repo/ui/components/tone-tag'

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
      aria-label={spoken}
      className="focus-visible:ring-ring inline-flex rounded-sm no-underline outline-none transition-hover focus-visible:ring-2 motion-safe:hover:-translate-y-px"
    >
      <ToneTag icon={ResendIcon}>
        {m['homepage.hero.badge']()}
        <HomepageStars className="border-foreground/15 text-muted-foreground ml-2.5 border-l pl-2.5 font-medium" />
      </ToneTag>
    </a>
  )
}
