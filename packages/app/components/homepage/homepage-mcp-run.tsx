import { HomepageMcpAgent } from '@/components/homepage/homepage-mcp-agent'
import { HomepageMcpConsole } from '@/components/homepage/homepage-mcp-console'
import {
  HOMEPAGE_MCP_MOMENTS,
  HOMEPAGE_MCP_SCRIPTS,
  HOMEPAGE_MCP_STEP_MS,
} from '@/constants/homepage-agents'
import { ToneTile } from '@repo/ui/components/tone-tile'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { useStillMotion } from '@repo/ui/hooks/use-still-motion'
import { useRef } from 'react'

export function HomepageMcpRun() {
  const figure = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(figure)
  const still = useStillMotion()
  const length = HOMEPAGE_MCP_MOMENTS.LENGTH
  const turn = useCycle(HOMEPAGE_MCP_SCRIPTS.length * length, HOMEPAGE_MCP_STEP_MS, alive)
  const script = HOMEPAGE_MCP_SCRIPTS[still ? 0 : Math.floor(turn / length)]
  const step = still ? length - 1 : turn % length

  if (!script) return null

  return (
    <div
      ref={figure}
      className="grid min-w-0 xl:grid-cols-[minmax(0,4fr)_auto_minmax(0,7fr)] xl:items-stretch"
    >
      <HomepageMcpAgent key={script.id} script={script} step={step} playing={alive} />
      <div aria-hidden className="relative flex items-center justify-center max-xl:h-10 xl:w-14">
        <span className="bg-tone-line absolute max-xl:inset-y-0 max-xl:w-px xl:inset-x-0 xl:h-px" />
        <ToneTile icon={BRAND_ICONS.MCP} className="relative size-9 rounded-lg [&_svg]:size-[18px]" />
      </div>
      <HomepageMcpConsole script={script} step={step} />
    </div>
  )
}
