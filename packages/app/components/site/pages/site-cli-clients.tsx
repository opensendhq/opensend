import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { siteCliClients } from '@/lib/site-cli'
import { m } from '@repo/messages/paraglide/messages'
import { CopyButton } from '@repo/ui/components/copy-button'
import { IconTile } from '@repo/ui/components/icon-tile'
import { Reveal } from '@repo/ui/components/reveal'
import { ICON_TILE_SIZES } from '@repo/ui/constants/shell'
import { cn } from '@repo/ui/lib/utils'

export function SiteCliClients() {
  return (
    <Reveal
      as="ul"
      data-cascade="deep"
      className={cn(
        HOMEPAGE_INSET_CLASS,
        'bg-background grid gap-4 py-10 md:grid-cols-2 lg:py-12',
      )}
    >
      {siteCliClients().map((client) => (
        <li
          key={client.id}
          className="bg-card rounded-surface shadow-raised flex min-w-0 items-center gap-3 border py-3 pl-4 pr-2.5"
        >
          <IconTile brand={client.mark} size={ICON_TILE_SIZES.LG} />
          <span className="min-w-0 flex-1">
            <span className="text-foreground block text-[15px] font-medium leading-5">
              {client.name}
            </span>
            <code className="text-muted-foreground block truncate font-mono text-xs leading-5">
              {client.command}
            </code>
          </span>
          <CopyButton
            value={client.command}
            label={m['app.codeFigure.copyCommand']()}
            reveal={false}
          />
        </li>
      ))}
    </Reveal>
  )
}
