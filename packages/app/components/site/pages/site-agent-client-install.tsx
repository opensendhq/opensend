import type { SiteAgentClientInstallProps } from '@/types/interfaces/site-agent-clients'
import { ArrowSquareOut } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'

export function SiteAgentClientInstall({ install }: SiteAgentClientInstallProps) {
  return (
    <Button asChild size="lg">
      <a href={install.href} target="_blank" rel="noreferrer" className="no-underline">
        {install.label()}
        <ArrowSquareOut />
      </a>
    </Button>
  )
}
