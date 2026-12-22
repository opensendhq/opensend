import { DOCS_TS } from '@/constants/docs'
import { SITE_MOVE_FLIP_MS, SITE_MOVE_SIDE_ORDER, SITE_MOVE_SIDES } from '@/constants/site-move'
import { siteMoveSample } from '@/lib/site-move'
import type { SiteMovePageProps } from '@/types/interfaces/site-move'
import type { SiteMoveSide } from '@/types/types/site-move'
import { PRODUCT_NAME, PRODUCT_SLUG } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CodeTabList } from '@repo/ui/components/code-tab-list'
import { CopyButton } from '@repo/ui/components/copy-button'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { useRef, useState } from 'react'

export function SiteMoveCalls({ move }: SiteMovePageProps) {
  const frame = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(frame)
  const [chosen, setChosen] = useState<SiteMoveSide | null>(null)
  const turn = useCycle(SITE_MOVE_SIDE_ORDER.length, SITE_MOVE_FLIP_MS, alive && !chosen)
  const side = chosen ?? SITE_MOVE_SIDE_ORDER[turn] ?? SITE_MOVE_SIDES.BEFORE
  const code = siteMoveSample(move, side)
  const lines = SITE_MOVE_SIDE_ORDER.map((each) => siteMoveSample(move, each).split('\n').length)
  const missing = Math.max(...lines) - code.split('\n').length
  const hold = () => setChosen(side)

  return (
    <div ref={frame} onPointerEnter={hold} onFocusCapture={hold} className="min-w-0">
      <CodeFigure
        tabbed
        code={`${code}${'\n'.repeat(missing)}`}
        language={DOCS_TS}
        caption={
          <CodeTabList
            items={[
              { value: SITE_MOVE_SIDES.BEFORE, label: move.head.label, mark: move.head.mark },
              { value: SITE_MOVE_SIDES.AFTER, label: PRODUCT_NAME, mark: PRODUCT_SLUG },
            ]}
            value={side}
            onValueChange={(value) =>
              setChosen(SITE_MOVE_SIDE_ORDER.find((each) => each === value) ?? side)
            }
            label={m['site.move.sides']()}
          />
        }
        actions={<CopyButton value={code} reveal={false} />}
        className="shadow-raised min-w-0"
      />
    </div>
  )
}
