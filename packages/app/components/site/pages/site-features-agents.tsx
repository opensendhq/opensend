import { HomepageSiteLink } from '@/components/homepage/homepage-site-link'
import { SiteFeaturesCard } from '@/components/site/pages/site-features-card'
import {
  SITE_FEATURES_AI_MENU,
  SITE_FEATURES_CHIP_CLASS,
  siteFeaturesAgentPages,
  siteFeaturesClients,
  siteFeaturesMenu,
} from '@/constants/site-features'
import { m } from '@repo/messages/paraglide/messages'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function SiteFeaturesAgents() {
  const menu = siteFeaturesMenu(SITE_FEATURES_AI_MENU)

  if (!menu) return null

  return (
    <div className="bg-card text-foreground rounded-surface shadow-overlay min-w-0 overflow-hidden border">
      <ul className="bg-border grid gap-px">
        {siteFeaturesAgentPages(menu).map((link) => (
          <li key={link.id} className="bg-card grid">
            <SiteFeaturesCard
              link={link}
              className="bg-card hover:bg-background focus-visible:bg-background sm:p-6"
            />
          </li>
        ))}
      </ul>
      <div className="border-t px-6 py-5">
        <p className={cn(STRIP_LABEL_CLASS, 'text-muted-foreground')}>
          {m['site.features.clientsLabel']()}
        </p>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {siteFeaturesClients(menu).map((link) => (
            <li key={link.id} className="flex">
              <HomepageSiteLink link={link} className={SITE_FEATURES_CHIP_CLASS}>
                {link.title()}
              </HomepageSiteLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
