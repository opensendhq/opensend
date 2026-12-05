import { SiteWindow } from '@/components/site/site-window'
import { HOMEPAGE_CODE_CHIP_CLASS } from '@/constants/homepage'
import {
  SITE_FEATURES_FACE_MS,
  siteFeaturesFaced,
  siteFeaturesFaces,
} from '@/constants/site-features'
import { BracketsCurly } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { PropertyList } from '@repo/ui/components/property-list'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { useRef } from 'react'

export function SiteFeaturesFaces() {
  const figure = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(figure)
  const faced = siteFeaturesFaced()
  const turn = useCycle(faced.length, SITE_FEATURES_FACE_MS, alive)
  const method = faced.at(turn) ?? faced.at(0)

  if (!method) return null

  return (
    <div ref={figure} className="min-w-0">
      <SiteWindow
        label={m['site.features.facesWindow']()}
        title={
          <>
            <BracketsCurly aria-hidden className="text-muted-foreground size-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate">{method.title}</span>
            <code className={HOMEPAGE_CODE_CHIP_CLASS}>{method.name}</code>
          </>
        }
      >
        <div className="p-5">
          <PropertyList columns={2} className="gap-y-4" items={siteFeaturesFaces(method)} />
        </div>
        <p className="text-muted-foreground border-t px-5 py-2.5 text-xs">
          {m['site.features.faceScope']({ scope: method.scope })}
        </p>
      </SiteWindow>
    </div>
  )
}
