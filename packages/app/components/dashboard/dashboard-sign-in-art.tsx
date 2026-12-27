import { HomepageHeroCard } from '@/components/homepage/homepage-hero-card'
import { DASHBOARD_SIGN_IN_ART_CLASS } from '@/constants/dashboard-sign-in'
import { FEATURE_TONES, STICKER_TILTS } from '@repo/ui/constants/tones'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import { m } from '@repo/messages/paraglide/messages'
import { Sticker } from '@repo/ui/components/sticker'

export function DashboardSignInArt() {
  return (
    <div className={DASHBOARD_SIGN_IN_ART_CLASS}>
      <Sticker
        icon={BRAND_ICONS.MCP}
        label={m['homepage.hero.stickerMcp']()}
        tilt={STICKER_TILTS.RIGHT}
        className="absolute -top-9 -right-12 z-10 max-xl:hidden"
      >
        {m['homepage.hero.stickerMcpValue']()}
      </Sticker>
      <HomepageHeroCard />
      <Sticker
        icon={BRAND_ICONS.GITHUB}
        label={m['homepage.hero.stickerGithub']()}
        tone={FEATURE_TONES.NEUTRAL}
        className="absolute -bottom-8 -left-12 z-10 max-xl:hidden"
      >
        {m['homepage.hero.stickerSource']()}
      </Sticker>
    </div>
  )
}
