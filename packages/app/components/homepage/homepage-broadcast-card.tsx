import { getLocale } from '@repo/messages/paraglide/runtime'
import {
  HOMEPAGE_BROADCAST_LOOKS,
  HOMEPAGE_BROADCAST_NAME,
  HOMEPAGE_BROADCAST_RECIPIENTS,
  HOMEPAGE_PERCENT,
} from '@/constants/homepage'
import { homepageBroadcastBatches, homepageBroadcastShare } from '@/lib/homepage-broadcast'
import type { HomepageBroadcastCardProps } from '@/types/interfaces/homepage'
import { Megaphone } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { Badge } from '@repo/ui/components/badge'
import { IconTile } from '@repo/ui/components/icon-tile'
import { Progress } from '@repo/ui/components/progress'
import { PropertyList } from '@repo/ui/components/property-list'

export function HomepageBroadcastCard({ run }: HomepageBroadcastCardProps) {
  const look = HOMEPAGE_BROADCAST_LOOKS[run.stage]

  return (
    <div aria-hidden className="bg-card rounded-surface shadow-raised select-none border">
      <div className="flex items-center gap-3 border-b px-5 py-4">
        <IconTile icon={Megaphone} />
        <div className="min-w-0 flex-1">
          <p className="text-muted-foreground text-xs">{m['homepage.broadcasts.eyebrow']()}</p>
          <p className="text-foreground truncate text-[15px] font-medium">
            {HOMEPAGE_BROADCAST_NAME}
          </p>
        </div>
        <Badge variant={look.tone}>{look.label()}</Badge>
      </div>
      <div className="px-5 py-5">
        <PropertyList
          columns={2}
          className="gap-y-4"
          items={[
            {
              id: 'audience',
              label: m['homepage.broadcasts.audience'](),
              value: m['homepage.agents.runAudienceValue'](),
            },
            {
              id: 'recipients',
              label: m['homepage.broadcasts.recipients'](),
              value: HOMEPAGE_BROADCAST_RECIPIENTS.toLocaleString(getLocale()),
            },
            {
              id: 'delivered',
              label: m['homepage.broadcasts.delivered'](),
              value: run.delivered.toLocaleString(getLocale()),
            },
            { id: 'failed', label: m['homepage.broadcasts.failed'](), value: 0 },
          ]}
        />
        <Progress
          value={(run.delivered / HOMEPAGE_BROADCAST_RECIPIENTS) * HOMEPAGE_PERCENT}
          className="mt-5"
        />
        <p className="text-muted-foreground mt-3 flex justify-between gap-3 text-xs tabular-nums">
          <AnimatedNumber
            value={m['homepage.broadcasts.batches']({
              sent: run.batches,
              total: homepageBroadcastBatches(),
            })}
          />
          <AnimatedNumber value={homepageBroadcastShare(run)} />
        </p>
      </div>
    </div>
  )
}
