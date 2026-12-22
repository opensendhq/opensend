import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { HOMEPAGE_SITE_MENUS } from '@/constants/homepage-site'
import {
  SITE_AGENTS_KIND_LABELS,
  SITE_AGENTS_KIND_MARKS,
  siteAgentClientOf,
} from '@/constants/site-agent-clients'
import { SITE_CLIENT_MENU } from '@/constants/site-pages'
import { IconTile } from '@repo/ui/components/icon-tile'
import { Reveal } from '@repo/ui/components/reveal'
import { StripCard } from '@repo/ui/components/strip-card'
import { ICON_TILE_SIZES } from '@repo/ui/constants/shell'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function SiteAgentsClients() {
  const menu = HOMEPAGE_SITE_MENUS.find((entry) => entry.id === SITE_CLIENT_MENU)

  if (!menu) return null

  return (
    <div className={cn(HOMEPAGE_INSET_CLASS, 'bg-background grid gap-10 py-10 lg:py-12')}>
      {menu.groups.map((group) => (
        <Reveal as="section" key={group.id} className="grid min-w-0 gap-4">
          {group.title ? (
            <h3 className={cn(STRIP_LABEL_CLASS, 'text-muted-foreground')}>{group.title()}</h3>
          ) : null}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {group.links.map((link) => {
              const client = siteAgentClientOf(link.id)
              const Mark = client ? SITE_AGENTS_KIND_MARKS[client.kind] : undefined

              if (!client || !link.to || !Mark) return null

              return (
                <li key={link.id} className="grid min-w-0">
                  <Link to={link.to} className="group grid min-w-0 no-underline">
                    <StripCard
                      label={SITE_AGENTS_KIND_LABELS[client.kind]?.()}
                      mark={<Mark aria-hidden />}
                      title={
                        <span className="flex min-w-0 items-center gap-3">
                          <IconTile
                            icon={link.icon}
                            brand={link.mark}
                            size={ICON_TILE_SIZES.LG}
                          />
                          {link.title()}
                        </span>
                      }
                      className="group-hover:border-gray-a8 group-focus-visible:border-gray-a8 transition-hover"
                    >
                      {link.lede()}
                    </StripCard>
                  </Link>
                </li>
              )
            })}
          </ul>
        </Reveal>
      ))}
    </div>
  )
}
