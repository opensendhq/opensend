import { HomepageSection } from '@/components/homepage/homepage-section'
import { HOMEPAGE_BUILT_FOR_LINKS } from '@/constants/homepage-site'
import type { SiteBuiltForProps } from '@/types/interfaces/site-built-for'
import { m } from '@repo/messages/paraglide/messages'
import { FigureLinks } from '@repo/ui/components/figure-links'

export function SiteBuiltFor({ current }: SiteBuiltForProps) {
  return (
    <HomepageSection>
      <FigureLinks
        items={HOMEPAGE_BUILT_FOR_LINKS.map((link) => ({
          value: link.id,
          label: link.title(),
          href: link.to,
          icon: link.icon,
        }))}
        value={current}
        aria-label={m['site.builtFor.nav']()}
      />
    </HomepageSection>
  )
}
