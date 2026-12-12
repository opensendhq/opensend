import { SiteWindow } from '@/components/site/site-window'
import { HOMEPAGE_MCP_TABLE_CLASS } from '@/constants/homepage-agents'
import {
  HOMEPAGE_SANDBOX_COLUMNS,
  HOMEPAGE_SANDBOX_KEY,
  HOMEPAGE_SANDBOX_LENGTH,
  HOMEPAGE_SANDBOX_STEP_MS,
  homepageSandboxRows,
} from '@/constants/homepage-sandbox'
import { EnvelopeSimple } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { useStillMotion } from '@repo/ui/hooks/use-still-motion'
import { useMemo, useRef } from 'react'

export function HomepageSandbox() {
  const homepageSandboxColumns = useMemo(() => HOMEPAGE_SANDBOX_COLUMNS(), [])
  const frame = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(frame)
  const still = useStillMotion()
  const turn = useCycle(HOMEPAGE_SANDBOX_LENGTH, HOMEPAGE_SANDBOX_STEP_MS, alive && !still)

  return (
    <div ref={frame} className="min-w-0">
      <SiteWindow
        label={m['homepage.developers.sandboxWindow']()}
        title={
          <>
            <EnvelopeSimple aria-hidden className="text-muted-foreground size-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate">{m['homepage.developers.sandboxTitle']()}</span>
            <code className="text-muted-foreground shrink-0 font-mono text-xs font-normal">
              {HOMEPAGE_SANDBOX_KEY}
            </code>
          </>
        }
      >
        <DataTable
          items={homepageSandboxRows(still ? HOMEPAGE_SANDBOX_LENGTH : turn)}
          columns={homepageSandboxColumns}
          itemKey={(row) => row.id}
          empty={{ title: m['homepage.developers.sandboxTitle']() }}
          className={HOMEPAGE_MCP_TABLE_CLASS}
        />
      </SiteWindow>
    </div>
  )
}
