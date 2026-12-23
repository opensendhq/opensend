import { SiteAgentClientInstall } from '@/components/site/pages/site-agent-client-install'
import { docsPagePath } from '@/constants/docs-nav'
import type { SiteAgentClientInstallProps } from '@/types/interfaces/site-agent-clients'
import { BookOpenText } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Link } from 'react-router'

export function SiteAgentClientActions({ install }: SiteAgentClientInstallProps) {
  return (
    <>
      <SiteAgentClientInstall install={install} />
      <Button asChild size="lg" variant="outline">
        <Link to={docsPagePath('mcp')} className="no-underline">
          <BookOpenText />
          {m['site.kit.readDocs']()}
        </Link>
      </Button>
    </>
  )
}
