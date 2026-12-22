import { HomepageSection } from '@/components/homepage/homepage-section'
import { HOMEPAGE_HERO_SECTION_CLASS } from '@/constants/homepage'
import type { HomepageHeroSectionProps } from '@/types/interfaces/homepage'
import { PixelGround } from '@repo/ui/components/pixel-ground'
import { PixelStart } from '@repo/ui/components/pixel-start'

export function HomepageHeroSection({ tone, children }: HomepageHeroSectionProps) {
  return (
    <HomepageSection tone={tone} className={HOMEPAGE_HERO_SECTION_CLASS}>
      <PixelGround />
      {children}
      <PixelStart />
    </HomepageSection>
  )
}
