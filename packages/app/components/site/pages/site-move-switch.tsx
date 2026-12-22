import { SiteMoveKindRow } from '@/components/site/pages/site-move-kind-row'
import { SiteWindow } from '@/components/site/site-window'
import {
  SITE_MOVE_KIND_MS,
  SITE_MOVE_KINDS,
  SITE_MOVE_KINDS_STILL,
} from '@/constants/site-move'
import { siteMoveKindState } from '@/lib/site-move'
import type { SiteMoveSwitchProps } from '@/types/interfaces/site-move'
import { m } from '@repo/messages/paraglide/messages'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { useRef } from 'react'

export function SiteMoveSwitch({ head }: SiteMoveSwitchProps) {
  const frame = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(frame)
  const turn = useCycle(SITE_MOVE_KINDS.length + 1, SITE_MOVE_KIND_MS, alive)
  const moved = alive ? turn : SITE_MOVE_KINDS_STILL

  return (
    <div ref={frame} className="min-w-0">
      <SiteWindow
        label={m['site.move.switchFigure']({ provider: head.label })}
        title={m['site.move.switchWho']()}
      >
        <ul className="divide-y">
          {SITE_MOVE_KINDS.map((kind, index) => (
            <SiteMoveKindRow
              key={kind.id}
              kind={kind}
              state={siteMoveKindState(index, moved)}
              head={head}
            />
          ))}
        </ul>
      </SiteWindow>
    </div>
  )
}
