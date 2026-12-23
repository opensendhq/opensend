import { AGENT_INSTALL_CHATGPT_GUIDE, AGENT_INSTALL_CLAUDE_URL } from '@/constants/agent-installs'
import { ArrowSquareOut } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'

export function DashboardSettingsAgentInstalls() {
  return (
    <>
      <Button asChild size="sm" variant="outline">
        <a
          href={AGENT_INSTALL_CLAUDE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="no-underline"
        >
          {m['dashboard.settingsIntegrations.addToClaude']()}
          <ArrowSquareOut />
        </a>
      </Button>
      <Button asChild size="sm" variant="outline">
        <a
          href={AGENT_INSTALL_CHATGPT_GUIDE}
          target="_blank"
          rel="noopener noreferrer"
          className="no-underline"
        >
          {m['dashboard.settingsIntegrations.addToChatgpt']()}
          <ArrowSquareOut />
        </a>
      </Button>
    </>
  )
}
