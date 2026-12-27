import type { SiteStatePlainProps } from '@/types/interfaces/site'
import { ArrowClockwise } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'

export function SiteStatePlain({ lead, rest }: SiteStatePlainProps) {
  return (
    <main className="bg-background grid min-h-svh place-content-center justify-items-center gap-4 px-6 text-center">
      <h1 className="text-foreground text-2xl font-medium text-balance">{lead}</h1>
      <p className="text-muted-foreground max-w-[44ch] text-[15px] leading-6 text-pretty">{rest}</p>
      <Button type="button" onClick={() => window.location.reload()} className="mt-2">
        <ArrowClockwise />
        {m['site.state.reload']()}
      </Button>
    </main>
  )
}
