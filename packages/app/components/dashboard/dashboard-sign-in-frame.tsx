import { HomepageHeroCard } from '@/components/homepage/homepage-hero-card'
import { HomepageHomeLink } from '@/components/homepage/homepage-home-link'
import { HomepagePanel } from '@/components/homepage/homepage-panel'
import {
  DASHBOARD_SIGN_IN_ART_PANEL_CLASS,
  DASHBOARD_SIGN_IN_ART_SIDE_CLASS,
  DASHBOARD_SIGN_IN_FORM_SIDE_CLASS,
  DASHBOARD_SIGN_IN_PAGE_CLASS,
} from '@/constants/dashboard-sign-in'
import { DESIGN_SYSTEM_ICON_CONTEXT } from '@/constants/design-system'
import type { DashboardSignInFrameProps } from '@/types/interfaces/dashboard-sign-in'
import { GithubLogo, IconContext, Plugs } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Sticker } from '@repo/ui/components/sticker'
import { DESIGN_SYSTEM_SURFACES } from '@repo/ui/constants/design-system'
import { FEATURE_TONES, STICKER_TILTS } from '@repo/ui/constants/tones'
import { useDesignSystemScope } from '@repo/ui/hooks/use-design-system-scope'

export function DashboardSignInFrame({ title, description, children }: DashboardSignInFrameProps) {
  useDesignSystemScope(DESIGN_SYSTEM_SURFACES.APP)

  return (
    <IconContext.Provider value={DESIGN_SYSTEM_ICON_CONTEXT}>
      <div className={DASHBOARD_SIGN_IN_PAGE_CLASS}>
        <div className={DASHBOARD_SIGN_IN_FORM_SIDE_CLASS}>
          <HomepageHomeLink className="self-start" />
          <main className="flex flex-1 items-center justify-center py-10">
            <div className="w-full max-w-[360px]">
              <h1 className="text-2xl font-semibold tracking-[-0.02em]">{title}</h1>
              <p className="text-muted-foreground mt-2 text-sm">{description}</p>
              <div className="mt-8 flex flex-col gap-4">{children}</div>
            </div>
          </main>
        </div>
        <div aria-hidden className={DASHBOARD_SIGN_IN_ART_SIDE_CLASS}>
          <HomepagePanel className={DASHBOARD_SIGN_IN_ART_PANEL_CLASS}>
            <div className="relative mx-auto w-full max-w-[25rem]">
              <Sticker
                icon={Plugs}
                label={m['homepage.hero.stickerMcp']()}
                tilt={STICKER_TILTS.RIGHT}
                className="absolute -right-12 -top-9 z-10 max-xl:hidden"
              >
                {m['homepage.hero.stickerMcpValue']()}
              </Sticker>
              <HomepageHeroCard />
              <Sticker
                icon={GithubLogo}
                label={m['homepage.hero.stickerGithub']()}
                tone={FEATURE_TONES.NEUTRAL}
                className="absolute -bottom-8 -left-12 z-10 max-xl:hidden"
              >
                {m['homepage.hero.stickerSource']()}
              </Sticker>
            </div>
          </HomepagePanel>
        </div>
      </div>
    </IconContext.Provider>
  )
}
