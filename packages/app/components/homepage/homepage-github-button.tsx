import { HomepageStars } from '@/components/homepage/homepage-stars'
import { useHomepageStars } from '@/hooks/use-homepage-stars'
import { homepageStarsLabel } from '@/lib/homepage-stars'
import type { HomepageGithubButtonProps } from '@/types/interfaces/homepage'
import { PRODUCT_NAME, PRODUCT_REPOSITORY_URL } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'

export function HomepageGithubButton({
  size,
  variant,
  compact = false,
  stars = true,
  className,
}: HomepageGithubButtonProps) {
  const count = useHomepageStars()
  const spoken = stars
    ? m['homepage.github.stars']({ product: PRODUCT_NAME, count: homepageStarsLabel(count) })
    : m['homepage.github.label']({ product: PRODUCT_NAME })

  return (
    <Button asChild size={size} variant={variant} className={className}>
      <a
        href={PRODUCT_REPOSITORY_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={compact ? spoken : undefined}
        className="no-underline"
      >
        <BRAND_ICONS.GITHUB />
        {compact ? null : m['homepage.github.star']()}
        {stars ? (
          <HomepageStars
            className={compact ? undefined : 'border-l border-current/20 pl-2.5 opacity-80'}
          />
        ) : null}
      </a>
    </Button>
  )
}
